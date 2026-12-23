package app.studygo;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import android.os.BatteryManager;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

/**
 * Study Go の Android アプリだけで使う機能。
 * アプリの画面（js/app.js）からは Capacitor.nativePromise('StudyGo', ...) で呼ぶ。
 */
@CapacitorPlugin(name = "StudyGo", permissions = { @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }) })
public class StudyGoPlugin extends Plugin {

    private String pendingText;
    private byte[] pendingBytes;

    // インターネットの接続（つながった／切れたを画面に知らせる）
    private ConnectivityManager.NetworkCallback netCb;
    private Boolean lastOnline = null;

    // 読み上げ（スピーキングテストの音声）
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsIniting = false;
    private Locale ttsLoc = null;
    private int ttsSeq = 0;
    private final List<PluginCall> ttsWait = new ArrayList<>();
    private final Map<String, PluginCall> ttsCalls = new HashMap<>();

    // 音声認識（スピーキングテストの答え）
    private SpeechRecognizer recognizer;
    private PluginCall recCall;
    private String recText = "";

    @Override
    public void load() {
        // スマホの「戻る」：アプリの中の画面を1つもどる。もどる先がないときはアプリを閉じずに裏へ回す。
        getActivity()
            .getOnBackPressedDispatcher()
            .addCallback(
                getActivity(),
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        getBridge()
                            .eval(
                                "(function(){try{return !!(window.SG&&SG.app&&SG.app.nativeBack&&SG.app.nativeBack());}catch(e){return false;}})()",
                                value -> {
                                    if (!"true".equals(value)) getActivity().moveTaskToBack(true);
                                }
                            );
                    }
                }
            );
        watchNetwork();
    }

    // ================= インターネットの接続 =================
    // オフラインのときに使えない機能（スタディーズ・苦手・入試・カップルモードなど）の判定に使う

    // スリープモードの間は、画面が消えないようにする（閉じたら元にもどす）
    @PluginMethod
    public void keepAwake(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity()
            .runOnUiThread(() -> {
                if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                call.resolve();
            });
    }

    private boolean isOnline() {
        ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return true;
        Network n = cm.getActiveNetwork();
        if (n == null) return false;
        NetworkCapabilities c = cm.getNetworkCapabilities(n);
        return c != null && c.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
    }

    private void tellNet() {
        boolean on = isOnline();
        if (lastOnline != null && lastOnline == on) return;
        lastOnline = on;
        if (getBridge() == null) return;
        getBridge().eval("window.SG&&SG.app&&SG.app.netChange&&SG.app.netChange(" + on + ")", null);
    }

    private void watchNetwork() {
        ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return;
        netCb = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network network) { tellNet(); }

            @Override
            public void onLost(Network network) { tellNet(); }

            @Override
            public void onCapabilitiesChanged(Network network, NetworkCapabilities caps) { tellNet(); }
        };
        try {
            cm.registerDefaultNetworkCallback(netCb);
        } catch (Exception e) {
            netCb = null;
        }
    }

    /** いまインターネットにつながっているか。{online:true/false} */
    @PluginMethod
    public void net(PluginCall call) {
        boolean on = isOnline();
        lastOnline = on;
        JSObject r = new JSObject();
        r.put("online", on);
        call.resolve(r);
    }

    // ================= 記録カードの画像 =================

    /** 画像（PNG・base64）を、保存する場所をえらんで保存する。 */
    @PluginMethod
    public void saveImage(PluginCall call) {
        byte[] bytes;
        try {
            bytes = Base64.decode(call.getString("data", ""), Base64.DEFAULT);
        } catch (Exception e) {
            call.reject("bad data");
            return;
        }
        if (bytes == null || bytes.length == 0) {
            call.reject("no data");
            return;
        }
        pendingBytes = bytes;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/png");
        intent.putExtra(Intent.EXTRA_TITLE, call.getString("name", "studygo-record.png"));
        startActivityForResult(call, intent, "saveImageResult");
    }

    @ActivityCallback
    private void saveImageResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        byte[] bytes = pendingBytes;
        pendingBytes = null;
        Intent data = result.getData();
        JSObject r = new JSObject();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null || bytes == null) {
            r.put("saved", false);
            call.resolve(r);
            return;
        }
        try (OutputStream os = getContext().getContentResolver().openOutputStream(data.getData(), "wt")) {
            if (os == null) throw new java.io.IOException("no stream");
            os.write(bytes);
            r.put("saved", true);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("write failed", e);
        }
    }

    /** 画像（PNG・base64）をほかのアプリにシェアする（LINE・インスタなど）。 */
    @PluginMethod
    public void shareImage(PluginCall call) {
        try {
            byte[] bytes = Base64.decode(call.getString("data", ""), Base64.DEFAULT);
            if (bytes == null || bytes.length == 0) {
                call.reject("no data");
                return;
            }
            File dir = new File(getContext().getCacheDir(), "share");
            if (!dir.exists() && !dir.mkdirs()) throw new java.io.IOException("no dir");
            String name = call.getString("name", "studygo-record.png").replaceAll("[^A-Za-z0-9._-]", "_");
            File f = new File(dir, name);
            try (FileOutputStream os = new FileOutputStream(f)) {
                os.write(bytes);
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("image/png");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            String text = call.getString("text");
            if (text != null && !text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(send, "記録カードをシェア");
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(chooser);
            JSObject r = new JSObject();
            r.put("shared", true);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("share failed", e);
        }
    }

    // アプリが裏へ回った／もどったことを画面に知らせる（テスト中にアプリを離れたかどうかの判定に使う）
    @Override
    protected void handleOnPause() {
        tellPaused(true);
        if (recognizer != null) getActivity().runOnUiThread(() -> finishListen(null, "aborted"));
        if (tts != null) {
            tts.stop();
            stopAllSpeak();
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (netCb != null) {
            try {
                ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
                if (cm != null) cm.unregisterNetworkCallback(netCb);
            } catch (Exception e) {
                // ignore
            }
            netCb = null;
        }
        if (tts != null) {
            tts.shutdown();
            tts = null;
            ttsLoc = null;
            ttsReady = false;
        }
        if (recognizer != null) {
            recognizer.destroy();
            recognizer = null;
        }
    }

    @Override
    protected void handleOnResume() {
        tellPaused(false);
        tellNet();
    }

    private void tellPaused(boolean paused) {
        if (getBridge() == null) return;
        getBridge().eval("window.SG&&SG.app&&SG.app.nativePause&&SG.app.nativePause(" + paused + ")", null);
    }

    /** バックアップのファイルを、保存する場所をえらんで保存する。 */
    @PluginMethod
    public void saveText(PluginCall call) {
        String text = call.getString("text");
        if (text == null) {
            call.reject("no text");
            return;
        }
        pendingText = text;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, call.getString("name", "studygo-backup.json"));
        startActivityForResult(call, intent, "saveTextResult");
    }

    @ActivityCallback
    private void saveTextResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        String text = pendingText;
        pendingText = null;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null || text == null) {
            JSObject r = new JSObject();
            r.put("saved", false);
            call.resolve(r);
            return;
        }
        Uri uri = data.getData();
        try (OutputStream os = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (os == null) throw new java.io.IOException("no stream");
            os.write(text.getBytes(StandardCharsets.UTF_8));
            JSObject r = new JSObject();
            r.put("saved", true);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("write failed", e);
        }
    }

    /** 充電の残り（0〜1）と、充電中かどうか。テストを始める前の確認に使う。 */
    @PluginMethod
    public void battery(PluginCall call) {
        JSObject r = new JSObject();
        BatteryManager bm = (BatteryManager) getContext().getSystemService(Context.BATTERY_SERVICE);
        int pct = bm == null ? Integer.MIN_VALUE : bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
        boolean ok = pct != Integer.MIN_VALUE && pct >= 0 && pct <= 100;
        r.put("ok", ok);
        r.put("level", ok ? pct / 100.0 : 0);
        r.put("charging", bm != null && bm.isCharging());
        call.resolve(r);
    }

    // ================= 読み上げ（スピーキング・リスニングの英語／面接テストの日本語） =================

    /** 文を1つ読み上げる。lang は en-US（はじめの設定）か ja-JP。読み終わったら {ok:true}。読めないときは {ok:false}（画面は文字を表示する）。 */
    @PluginMethod
    public void speak(PluginCall call) {
        if (tts == null) {
            ttsIniting = true;
            ttsWait.add(call);
            tts = new TextToSpeech(getContext(), status -> {
                ttsIniting = false;
                ttsReady = status == TextToSpeech.SUCCESS && tts != null;
                if (ttsReady) tts.setOnUtteranceProgressListener(ttsListener);
                List<PluginCall> wait = new ArrayList<>(ttsWait);
                ttsWait.clear();
                for (PluginCall c : wait) {
                    if (ttsReady) doSpeak(c);
                    else resolveOk(c, false);
                }
            });
            return;
        }
        if (ttsIniting) {
            ttsWait.add(call);
            return;
        }
        if (!ttsReady) {
            resolveOk(call, false);
            return;
        }
        doSpeak(call);
    }

    private void doSpeak(PluginCall call) {
        String text = call.getString("text", "");
        if (text == null || text.trim().isEmpty()) {
            resolveOk(call, true);
            return;
        }
        Float pitch = call.getFloat("pitch", 1f);
        Float rate = call.getFloat("rate", 0.9f);
        // 端末にその言語の声が入っていないときは、読み上げずに文字を表示してもらう
        Locale loc = "ja-JP".equals(call.getString("lang", "en-US")) ? Locale.JAPAN : Locale.US;
        if (!loc.equals(ttsLoc)) {
            if (tts.setLanguage(loc) < TextToSpeech.LANG_AVAILABLE) {
                ttsLoc = null;
                resolveOk(call, false);
                return;
            }
            ttsLoc = loc;
        }
        tts.setPitch(pitch == null ? 1f : pitch);
        tts.setSpeechRate(rate == null ? 0.9f : rate);
        String id = "u" + (++ttsSeq);
        synchronized (ttsCalls) {
            ttsCalls.put(id, call);
        }
        if (tts.speak(text, TextToSpeech.QUEUE_ADD, null, id) != TextToSpeech.SUCCESS) {
            PluginCall c;
            synchronized (ttsCalls) {
                c = ttsCalls.remove(id);
            }
            if (c != null) resolveOk(c, false);
        }
    }

    private final UtteranceProgressListener ttsListener = new UtteranceProgressListener() {
        @Override
        public void onStart(String id) {}

        @Override
        public void onDone(String id) {
            done(id, true);
        }

        @Override
        public void onError(String id) {
            done(id, false);
        }

        @Override
        public void onStop(String id, boolean interrupted) {
            done(id, false);
        }

        private void done(String id, boolean ok) {
            PluginCall c;
            synchronized (ttsCalls) {
                c = ttsCalls.remove(id);
            }
            if (c != null) resolveOk(c, ok);
        }
    };

    /** 読み上げを止める。 */
    @PluginMethod
    public void stopSpeak(PluginCall call) {
        if (tts != null) tts.stop();
        stopAllSpeak();
        call.resolve();
    }

    private void stopAllSpeak() {
        List<PluginCall> list;
        synchronized (ttsCalls) {
            list = new ArrayList<>(ttsCalls.values());
            ttsCalls.clear();
        }
        for (PluginCall c : list) resolveOk(c, false);
    }

    private void resolveOk(PluginCall call, boolean ok) {
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }

    // ================= スピーキングテスト：音声認識 =================

    /** マイクで英語（面接テストでは日本語、lang: ja-JP）を聞き取る。話し終わると {text, conf}、だめなときは {error}。とちゅうの文字は SG.app.spkPartial() に送る。 */
    @PluginMethod
    public void listen(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "micPermission");
            return;
        }
        startListen(call);
    }

    @PermissionCallback
    private void micPermission(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) startListen(call);
        else {
            JSObject r = new JSObject();
            r.put("error", "not-allowed");
            call.resolve(r);
        }
    }

    private void startListen(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            finishListen(null, "aborted");
            if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
                JSObject r = new JSObject();
                r.put("error", "unavailable");
                call.resolve(r);
                return;
            }
            recCall = call;
            recText = "";
            recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
            recognizer.setRecognitionListener(new RecognitionListener() {
                @Override
                public void onReadyForSpeech(Bundle params) {}

                @Override
                public void onBeginningOfSpeech() {}

                @Override
                public void onRmsChanged(float rmsdB) {}

                @Override
                public void onBufferReceived(byte[] buffer) {}

                @Override
                public void onEndOfSpeech() {}

                @Override
                public void onEvent(int eventType, Bundle params) {}

                @Override
                public void onPartialResults(Bundle b) {
                    ArrayList<String> list = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (list == null || list.isEmpty() || list.get(0) == null) return;
                    recText = list.get(0);
                    if (getBridge() != null) getBridge().eval("window.SG&&SG.app&&SG.app.spkPartial&&SG.app.spkPartial(" + JSONObject.quote(recText) + ")", null);
                }

                @Override
                public void onResults(Bundle b) {
                    ArrayList<String> list = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    float[] conf = b.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES);
                    if (list != null && !list.isEmpty() && list.get(0) != null) recText = list.get(0);
                    JSObject r = new JSObject();
                    r.put("text", recText);
                    if (conf != null && conf.length > 0 && conf[0] > 0) r.put("conf", (double) conf[0]);
                    finishListen(r, null);
                }

                @Override
                public void onError(int error) {
                    String e;
                    if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) e = "not-allowed";
                    else if (error == SpeechRecognizer.ERROR_NETWORK || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) e = "network";
                    else if (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) e = "no-speech";
                    else e = "error";
                    finishListen(null, e);
                }
            });
            Intent it = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            it.putExtra(RecognizerIntent.EXTRA_LANGUAGE, call.getString("lang", "en-US"));
            it.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            it.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 3000L);
            it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 3000L);
            recognizer.startListening(it);
        });
    }

    /** 聞き取りを終える。cancel:true なら結果を捨てる。 */
    @PluginMethod
    public void stopListen(PluginCall call) {
        boolean cancel = Boolean.TRUE.equals(call.getBoolean("cancel", false));
        getActivity().runOnUiThread(() -> {
            if (recognizer != null) {
                if (cancel) finishListen(null, "aborted");
                else recognizer.stopListening();
            }
            call.resolve();
        });
    }

    // UI スレッドで呼ぶ
    private void finishListen(JSObject result, String error) {
        PluginCall c = recCall;
        recCall = null;
        if (recognizer != null) {
            recognizer.destroy();
            recognizer = null;
        }
        if (c == null) return;
        JSObject r = result != null ? result : new JSObject();
        if (result == null) {
            if (recText != null && !recText.isEmpty()) r.put("text", recText);
            else r.put("error", error == null ? "error" : error);
        }
        c.resolve(r);
    }
}
