package app.studygo;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.BatteryManager;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Study Go の Android アプリだけで使う機能。
 * アプリの画面（js/app.js）からは Capacitor.nativePromise('StudyGo', ...) で呼ぶ。
 */
@CapacitorPlugin(name = "StudyGo")
public class StudyGoPlugin extends Plugin {

    private String pendingText;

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
    }

    // アプリが裏へ回った／もどったことを画面に知らせる（テスト中にアプリを離れたかどうかの判定に使う）
    @Override
    protected void handleOnPause() {
        tellPaused(true);
    }

    @Override
    protected void handleOnResume() {
        tellPaused(false);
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
}
