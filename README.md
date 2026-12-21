# 하루 한 줄

React Native 0.81.5와 Expo SDK 54로 만든 명언 액자 및 시계 앱입니다. Android 7.0 이상과 iOS 15.1 이상을 대상으로 합니다.

## 1.0.2 업데이트

가로 모드에서 명언과 출처가 잘리지 않도록 스크롤을 없애고 실제 줄바꿈 높이에 맞춰 글자 크기를 조절합니다. 줄바꿈이 매우 많으면 표시할 때만 줄바꿈을 공백으로 합칩니다. 사진 위에는 글자색에 맞춘 반투명 바탕을 표시합니다. 웹 번들 생성 후 python landscape.py로 작은 화면과 사진 배경에서 표시 영역을 검사합니다.

## 1.0.1 업데이트

- 첨부 명언 중 문장과 출처가 동일한 중복 1개를 제외하고 98개를 추가했습니다. 새 설치 시 기존 속담까지 101개입니다. 기존 설치본에서는 등록한 명언과 표시 순서를 유지하고 새 문장을 목록 끝에 한 번만 추가합니다.
- 설정 → 배경과 글자색에서 밤하늘, 단색, 사진 중 선택합니다. 추천 조합은 먹빛, 한지, 솔숲, 라벤더, 흑백, 노을입니다. 배경색과 글자색은 각각 색상 원 또는 6자리 HEX 코드로 지정할 수 있습니다.
- 사진은 기기에 복사해 사용합니다. 사진 위 배경색 농도를 높이면 배경색이 더 진해집니다. ‘배경 사진 지우기’는 앱에서 사용하는 사본을 지우며 갤러리 원본은 유지합니다.

## 사용 방법

- 오른쪽 아래 + 버튼을 눌러 명언과 출처를 입력하고 ‘저장하고 표시’를 누릅니다. 목록에서 문장을 누르면 바로 표시되며 연필과 휴지통으로 수정하거나 삭제할 수 있습니다. 마지막 한 문장은 수정하거나 다른 문장을 추가한 뒤 삭제할 수 있습니다.
- 기본 전환 간격은 30초입니다. 설정에서 자동 전환을 끄거나 10초, 30초, 1분, 5분 중 하나를 선택합니다.
- 하단의 시계에서 전자시계, 초침시계, 스톱워치를 선택합니다. 24시간 설정은 전자시계와 초침시계의 숫자 표시에 적용됩니다. 날짜와 시각은 기기 기준입니다.
- 왼쪽 아래 버튼으로 메뉴를 숨깁니다. 오른쪽 아래 축소 버튼으로 복귀합니다. 기기 전력 소모를 줄이려면 설정에서 화면 켜짐 유지를 끕니다.
- 명언과 설정은 기기에만 저장됩니다. 앱 데이터를 지우면 삭제됩니다. 스톱워치 기록은 앱을 종료하면 초기화됩니다.
- 날씨는 서울이 기본입니다. 설정에서 지역 변경 또는 숨김이 가능합니다. 현재 위치를 선택하면 권한을 요청하고 소수점 둘째 자리로 반올림한 좌표를 [Open-Meteo](https://open-meteo.com/)에 전송합니다. 인터넷 연결이 필요하며 약 30분마다 갱신됩니다. 상용 배포 전 [이용 조건](https://open-meteo.com/en/terms)을 확인하세요.

## 개발

Node.js 22와 npm으로 프로젝트 폴더에서 실행합니다.

```sh
npm ci
npm test
npm run web
npm run android
```

Android는 JDK 17과 Android SDK 36이 필요합니다. Windows에서 네이티브 빌드 시 경로 문제를 피하려면 짧은 영문 경로로 소스를 복사하세요. iOS는 macOS와 Xcode에서 `npm run ios`로 실행합니다. 네이티브 폴더는 Expo가 생성합니다.

`npx expo export --platform all`로 번들 생성 후 Python Playwright와 Chromium이 설치된 환경에서 `python smoke.py`를 실행하면 예시 날씨로 웹 UI를 테스트합니다.

Haru.apk는 ARM 및 x86 계열의 32/64비트 Android 기기와 에뮬레이터용입니다. 디버그 키로 서명한 테스트용 릴리스 빌드입니다. 스토어 배포 시 자체 서명 설정과 별도 기기 검증이 필요합니다.

## Android 에뮬레이터 설치

ARM 전용 APK는 x86_64 에뮬레이터에서 설치에 성공해도 시작 시 libreactnative.so 로드 오류가 발생할 수 있습니다. 아래 명령은 Windows PowerShell에서 네 가지 CPU용 라이브러리를 모두 포함해 빌드하고 연결된 한 대의 에뮬레이터에 설치합니다. 기존 설치본과 서명 키가 같으면 저장 데이터를 유지합니다.

```powershell
npx expo prebuild -p android --no-install
Set-Location android
$env:NODE_ENV = 'production'
.\gradlew.bat :app:assembleRelease '-PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64'
adb -e install -r .\app\build\outputs\apk\release\app-release.apk
adb -e shell am start -W -n com.harudisplay.daily/.MainActivity
```

서체는 Noto Serif KR이며 SIL Open Font License 1.1을 따릅니다. 라이선스는 node_modules/@expo-google-fonts/noto-serif-kr/LICENSE_FONT에 있습니다.
