; Study Go — Windows のインストーラー（NSIS）。scripts/build.mjs から作る。
; 管理者の許可がなくても入れられるように、使っている人のフォルダに入れる。勉強の記録は %APPDATA%\Study Go にあり、入れ直しても消えない。
Unicode true
ManifestDPIAware true
ManifestSupportedOS all
!include "MUI2.nsh"
!include "WinVer.nsh"
!include "LogicLib.nsh"

!define APP "Study Go"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\StudyGo"

Name "${APP}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\StudyGo"
RequestExecutionLevel user
!ifdef FAST
  SetCompressor zlib
!else
  SetCompressor /SOLID lzma
  SetCompressorDictSize 32
!endif
BrandingText "Study Go ${VERSION}"
ShowInstDetails nevershow
ShowUninstDetails nevershow

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1041 "ProductName" "${APP}"
VIAddVersionKey /LANG=1041 "FileDescription" "${APP} インストーラー"
VIAddVersionKey /LANG=1041 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1041 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1041 "LegalCopyright" "${APP}"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${SIDE}"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${SIDE}"
!define MUI_WELCOMEPAGE_TITLE "Study Go ${VERSION} を入れます"
!define MUI_WELCOMEPAGE_TEXT "目標に向かうすべての学生のための勉強アプリです。$\r$\n$\r$\nWindows 7（SP1）・8・8.1・10・11 で使えます（32bit・64bit）。$\r$\n$\r$\n前の Study Go が入っているときは、新しい版に入れかわります。勉強の記録は消えません。$\r$\n$\r$\n「インストール」を押すと始まります。"
!define MUI_FINISHPAGE_TITLE "インストールが終わりました"
!define MUI_FINISHPAGE_TEXT "デスクトップとスタートメニューの「Study Go」から開けます。"
!define MUI_FINISHPAGE_RUN "$INSTDIR\StudyGo.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Study Go を開く"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Japanese"

Function .onInit
  ${IfNot} ${AtLeastWin7}
    MessageBox MB_ICONSTOP|MB_OK "Study Go は Windows 7（SP1）以降で使えます。" /SD IDOK
    Abort
  ${EndIf}
  ${If} ${IsWin7}
  ${AndIfNot} ${AtLeastServicePack} 1
    MessageBox MB_ICONSTOP|MB_OK "Windows 7 は Service Pack 1（SP1）が必要です。$\r$\nWindows Update をしてから、もう一度開いてください。" /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

; アプリが開いたままだと入れかえられないので、閉じてもらう
!macro WaitClosed UN
Function ${UN}WaitClosed
  again:
  IfFileExists "$INSTDIR\StudyGo.exe" 0 done
  ClearErrors
  FileOpen $0 "$INSTDIR\StudyGo.exe" a
  IfErrors 0 ok
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Study Go が開いています。閉じてから「再試行」を押してください。" /SD IDCANCEL IDRETRY again
    Abort
  ok:
  FileClose $0
  done:
FunctionEnd
!macroend
!insertmacro WaitClosed ""
!insertmacro WaitClosed "un."

Section "Install"
  Call WaitClosed
  ; 前の版のファイルを消してから入れる（消すのは、このアプリのフォルダだけ）
  RMDir /r "$LOCALAPPDATA\Programs\StudyGo\resources"
  RMDir /r "$LOCALAPPDATA\Programs\StudyGo\locales"
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\StudyGo.exe"
  CreateShortCut "$DESKTOP\${APP}.lnk" "$INSTDIR\StudyGo.exe"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${REGKEY}" "Publisher" "${APP}"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\StudyGo.exe"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${REGKEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${REGKEY}" "EstimatedSize" ${SIZE_KB}
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\StudyGo"
  Call un.WaitClosed
  RMDir /r "$LOCALAPPDATA\Programs\StudyGo"
  Delete "$SMPROGRAMS\${APP}.lnk"
  Delete "$DESKTOP\${APP}.lnk"
  DeleteRegKey HKCU "${REGKEY}"
  ; 勉強の記録は、消すと元にもどせないので、たずねてから消す（はじめは「いいえ」）
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "勉強の記録も消しますか？$\r$\n（「いいえ」なら、また入れたときに続きから使えます）" /SD IDNO IDNO keep
    RMDir /r "$APPDATA\Study Go"
  keep:
SectionEnd
