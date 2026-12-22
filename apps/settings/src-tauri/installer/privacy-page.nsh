!ifndef D25DESK_PRIVACY_PAGE_INCLUDED
!define D25DESK_PRIVACY_PAGE_INCLUDED
!include nsDialogs.nsh

Var D25DeskPrivacyCheckbox

LangString D25DeskPrivacyTitle 1033 "Privacy"
LangString D25DeskPrivacyTitle 1034 "Privacidad"
LangString D25DeskPrivacyTitle 1036 "Confidentialité"
LangString D25DeskPrivacySubtitle 1033 "Optional connections and your preferences"
LangString D25DeskPrivacySubtitle 1034 "Conexiones opcionales y tus preferencias"
LangString D25DeskPrivacySubtitle 1036 "Connexions facultatives et préférences"
LangString D25DeskPrivacyBody 1033 "D25Desk has no analytics or telemetry. When update checks are enabled in Settings, it checks GitHub once a day for a published version and asks before opening the release page. It never downloads or installs updates automatically. GitHub receives your IP for this check. AI usage reads client credentials locally and authenticates only with its provider.$\r$\n$\r$\nWeather is enabled by default and needs a city or Windows location permission. Approximate coordinates go to Open-Meteo, or MET Norway as a backup; city lookup may use BigDataCloud. Selected wallpapers download from GitHub. These services see your IP.$\r$\n$\r$\nPreferences and caches stay on your PC. Optional connections can be disabled in Settings. Manual updates preserve existing choices."
LangString D25DeskPrivacyBody 1034 "D25Desk no tiene analítica ni telemetría. Si las búsquedas de actualizaciones están activadas en Ajustes, consulta GitHub una vez al día por versiones publicadas y pregunta antes de abrir la página de versiones. Nunca descarga ni instala actualizaciones automáticamente. GitHub recibe tu IP para esta consulta. El uso de IA lee credenciales locales y se autentica solo con su proveedor.$\r$\n$\r$\nEl clima está activo por defecto y necesita una ciudad o permiso de ubicación de Windows. Envía coordenadas aproximadas a Open-Meteo, o MET Norway como respaldo; buscar la ciudad puede usar BigDataCloud. Los fondos elegidos se descargan de GitHub. Estos servicios reciben tu IP.$\r$\n$\r$\nAjustes y cachés quedan en tu PC. Puedes desactivar estas conexiones en Ajustes. Las actualizaciones manuales conservan tus preferencias."
LangString D25DeskPrivacyBody 1036 "D25Desk n'a ni analyse ni télémétrie. Lorsque la recherche de mises à jour est activée dans Paramètres, il consulte GitHub une fois par jour pour les versions publiées et demande avant d'ouvrir la page des versions. Il ne télécharge ni n'installe jamais les mises à jour automatiquement. GitHub reçoit votre IP pour cette vérification. L'usage IA lit les identifiants locaux et s'authentifie uniquement auprès du fournisseur concerné.$\r$\n$\r$\nLa météo est activée par défaut et nécessite une ville ou l'autorisation de localisation Windows. Les coordonnées approximatives vont à Open-Meteo, ou MET Norway en secours ; la ville peut être recherchée via BigDataCloud. Les fonds choisis viennent de GitHub. Ces services voient votre IP.$\r$\n$\r$\nRéglages et caches restent sur votre PC. Ces connexions se désactivent dans Paramètres. Les mises à jour manuelles conservent vos choix."
LangString D25DeskPrivacyLink 1033 "Full privacy policy and service policies"
LangString D25DeskPrivacyLink 1034 "Política completa y políticas de los servicios"
LangString D25DeskPrivacyLink 1036 "Politique complète et politiques des services"
LangString D25DeskPrivacyOfflineLabel 1033 "Disable AI usage and weather on first launch"
LangString D25DeskPrivacyOfflineLabel 1034 "Desactivar el uso de IA y el clima al iniciar"
LangString D25DeskPrivacyOfflineLabel 1036 "Désactiver l'usage IA et la météo au démarrage"
LangString D25DeskPrivacyExisting 1033 "An existing configuration was found. Change these choices in Settings."
LangString D25DeskPrivacyExisting 1034 "Ya existe una configuración. Cambia estas opciones desde Ajustes."
LangString D25DeskPrivacyExisting 1036 "Une configuration existe déjà. Modifiez ces choix dans Paramètres."

Function D25DeskPrivacyPage
  IfSilent 0 +2
    Abort
  ${If} $PassiveMode = 1
  ${OrIf} $UpdateMode = 1
    Abort
  ${EndIf}
  !insertmacro MUI_HEADER_TEXT "$(D25DeskPrivacyTitle)" "$(D25DeskPrivacySubtitle)"
  nsDialogs::Create 1018
  Pop $R0
  ${If} $R0 == error
    Abort
  ${EndIf}
  ${NSD_CreateLabel} 0 0 100% 58% "$(D25DeskPrivacyBody)"
  Pop $R0
  ${NSD_CreateLink} 0 62% 100% 8% "$(D25DeskPrivacyLink)"
  Pop $R0
  ${NSD_OnClick} $R0 D25DeskOpenPrivacyPolicy
  ${NSD_CreateCheckbox} 0 74% 100% 12% "$(D25DeskPrivacyOfflineLabel)"
  Pop $D25DeskPrivacyCheckbox
  ${If} ${FileExists} "$APPDATA\D25Desk\config.json"
    EnableWindow $D25DeskPrivacyCheckbox 0
    ${NSD_CreateLabel} 0 87% 100% 12% "$(D25DeskPrivacyExisting)"
    Pop $R0
  ${ElseIf} $D25DeskPrivacyOffline = 1
    ${NSD_SetState} $D25DeskPrivacyCheckbox ${BST_CHECKED}
  ${EndIf}
  nsDialogs::Show
FunctionEnd

Function D25DeskPrivacyLeave
  ${NSD_GetState} $D25DeskPrivacyCheckbox $D25DeskPrivacyOffline
FunctionEnd

Function D25DeskOpenPrivacyPolicy
  Pop $R0
  ExecShell "open" "https://www.d25.live/privacy"
FunctionEnd
!endif
