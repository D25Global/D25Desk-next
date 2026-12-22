; The dock (D25Desk.exe) is a bundled sidecar, not the Tauri main binary, so the
; installer stops and starts it itself.
!include "${__FILEDIR__}\taskbar.nsh"
!define D25DESK_INSTALLER_DIRECTORY "${__FILEDIR__}"
!include "${__FILEDIR__}\privacy-preferences.nsh"

; Quits the dock, gives the Windows taskbar back and waits for every
; D25Desk.exe (dock and watchdog) to exit, so its file can be replaced.
!macro D25DESK_STOP_DOCK
  ${If} ${FileExists} "$INSTDIR\D25Desk.exe"
    ExecWait '"$INSTDIR\D25Desk.exe" --quit'
  ${EndIf}
  nsis_tauri_utils::KillProcessCurrentUser "d25desk-settings.exe"
  Pop $R9
  nsis_tauri_utils::KillProcessCurrentUser "D25Desk.exe"
  Pop $R9
  StrCpy $D25DeskDockStopped 0
  StrCpy $R8 0
  ${Do}
    nsis_tauri_utils::FindProcessCurrentUser "D25Desk.exe"
    Pop $R9
    ${If} $R9 <> 0
      StrCpy $D25DeskDockStopped 1
      ${Break}
    ${EndIf}
    ${If} $R8 >= 50
      ; Still running after 5 s: force it, then verify it really stopped.
      nsis_tauri_utils::KillProcessCurrentUser "D25Desk.exe"
      Pop $R9
      Sleep 300
      nsis_tauri_utils::FindProcessCurrentUser "D25Desk.exe"
      Pop $R9
      ${If} $R9 <> 0
        StrCpy $D25DeskDockStopped 1
      ${EndIf}
      ${Break}
    ${EndIf}
    Sleep 100
    IntOp $R8 $R8 + 1
  ${Loop}
  StrCpy $D25DeskTaskbarRestored 0
  ${If} $D25DeskDockStopped = 1
    !insertmacro D25DESK_RESTORE_TASKBAR
  ${EndIf}
!macroend

!macro NSIS_HOOK_PREINSTALL
  !insertmacro D25DESK_STOP_DOCK
!macroend

!macro NSIS_HOOK_POSTINSTALL
  ${If} $D25DeskPrivacyOffline = 1
    Push "$APPDATA\D25Desk"
    Call D25DeskApplyPrivacyPreferences
    ${If} ${Errors}
      Abort "Could not save privacy preferences. D25Desk has not been started."
    ${EndIf}
  ${EndIf}
  ; Manual updates keep whatever the user chose in Settings.
  ${If} $UpdateMode <> 1
    ExecWait '"$INSTDIR\D25Desk.exe" --autostart on'
  ${EndIf}
  ; Unelevated, even if the installer was run as administrator.
  nsis_tauri_utils::RunAsUser "$INSTDIR\D25Desk.exe" ""
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  !insertmacro D25DESK_STOP_DOCK
  ${If} $D25DeskTaskbarRestored <> 1
    SetErrorLevel 2
    Abort "Windows taskbar restoration could not be verified. Uninstall stopped before removing D25Desk or recovery data. Retry when Explorer is responding."
  ${EndIf}
  ; Removes the logon task (and an older Run entry), which would otherwise
  ; keep pointing at the deleted D25Desk.exe. Updates keep it.
  ${If} $UpdateMode <> 1
  ${AndIf} ${FileExists} "$INSTDIR\D25Desk.exe"
    ExecWait '"$INSTDIR\D25Desk.exe" --autostart off'
    ; Claude Code would keep calling the deleted file.
    ExecWait '"$INSTDIR\D25Desk.exe" --remove-claude-hooks'
  ${EndIf}
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ${If} $UpdateMode <> 1
    SetShellVarContext current
    ; Never erase a recovery record unless restoration has been confirmed.
    ${If} $D25DeskTaskbarRestored = 1
      RmDir /r "$LOCALAPPDATA\D25Desk"
    ${EndIf}
    ; Where D25Desk remembers that it starts with Windows.
    DeleteRegKey HKCU "Software\D25Desk"
    ${If} $DeleteAppDataCheckboxState = 1
      RmDir /r "$APPDATA\D25Desk"
    ${EndIf}
  ${EndIf}
!macroend
