<#
  Compila BioPeat Pluma sin Gradle (Windows PowerShell 5.1).
    .\build.ps1          prueba, compila y deja el APK firmado en assets\pluma
    .\build.ps1 -Debug   APK de prueba (estados sin NFC); se queda en la carpeta de trabajo
#>
param(
  [string]$WorkDir = (Join-Path $env:TEMP 'biopeat-pluma-build'),
  [string]$Sdk = (Join-Path $env:LOCALAPPDATA 'Android\Sdk'),
  [string]$Jdk = 'C:\Program Files\Android\Android Studio\jbr',
  [switch]$Debug
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$VersionCode = 1
$VersionName = '1.0'
$MinSdk = 26
$TargetSdk = 36

$here = $PSScriptRoot
$bt = Join-Path $Sdk 'build-tools\36.0.0'
$androidJar = Join-Path $Sdk 'platforms\android-37.0\android.jar'
$java = Join-Path $Jdk 'bin\java.exe'
$javac = Join-Path $Jdk 'bin\javac.exe'
$env:JAVA_HOME = $Jdk
$utf8 = New-Object Text.UTF8Encoding($false)

function Invoke-Tool([string]$Exe, [string[]]$Arguments) {
  & $Exe @Arguments
  if ($LASTEXITCODE -ne 0) { throw "Falla $(Split-Path $Exe -Leaf) (codigo $LASTEXITCODE)" }
}
function Get-Sources([string]$Dir) {
  @(Get-ChildItem $Dir -Recurse -Filter *.java | Sort-Object FullName | ForEach-Object FullName)
}

# 1. Dependencias, con su SHA-256 fijado
$maven = 'https://repo1.maven.org/maven2'
$deps = @(
  @('net/cacheux/nvplib/nvplib-core-jvm/0.2.0/nvplib-core-jvm-0.2.0.jar',
    'a7c9751aaa1a74a6d0f66dead7b2628dff22a3cfa26227d14d61b3bd6eb2c4e3'),
  @('net/cacheux/bytonio/bytonio-core-jvm/0.0.3/bytonio-core-jvm-0.0.3.jar',
    '2df4ca7cc99b75f617ea264840b27bc5bbd3d9f0018f05cc961dc80286934b54'),
  @('org/jetbrains/kotlin/kotlin-stdlib/2.2.20/kotlin-stdlib-2.2.20.jar',
    '8836ccffd3585fadda9901244b20d42901d2f3cd581058d8434e2ffabcf3a3e7')
)
$libDir = Join-Path $WorkDir 'libs'
New-Item -ItemType Directory -Force $libDir | Out-Null
$libs = foreach ($d in $deps) {
  $file = Join-Path $libDir (Split-Path $d[0] -Leaf)
  if (-not (Test-Path $file)) { Invoke-WebRequest "$maven/$($d[0])" -OutFile $file -UseBasicParsing }
  if ((Get-FileHash $file -Algorithm SHA256).Hash -ne $d[1]) {
    Remove-Item $file
    throw "SHA-256 distinto del esperado: $file"
  }
  $file
}

# 2. Carpeta de salida limpia
$kind = if ($Debug) { 'debug' } else { 'release' }
$out = Join-Path $WorkDir $kind
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
foreach ($n in 'gen', 'classes', 'dex', 'assets', 'test') {
  New-Item -ItemType Directory -Force (Join-Path $out $n) | Out-Null
}

# 3. Recursos y manifiesto
$manifest = [IO.File]::ReadAllText((Join-Path $here 'AndroidManifest.xml'))
$extra = @()
if ($Debug) {
  $manifest = $manifest.Replace('<!--DEBUG-->', '<activity android:name=".DebugActivity" ' +
    'android:exported="true"><intent-filter><action android:name="android.intent.action.VIEW" />' +
    '<category android:name="android.intent.category.DEFAULT" />' +
    '<category android:name="android.intent.category.BROWSABLE" />' +
    '<data android:scheme="biopeatpluma-debug" /></intent-filter></activity>')
  Copy-Item (Join-Path $here 'test\nvp_datatest.txt') (Join-Path $out 'assets')
  $extra = @('-A', (Join-Path $out 'assets'), '--debug-mode')
}
[IO.File]::WriteAllText("$out\AndroidManifest.xml", $manifest, $utf8)
Invoke-Tool "$bt\aapt2.exe" @('compile', '--dir', "$here\res", '-o', "$out\res.zip")
Invoke-Tool "$bt\aapt2.exe" (@('link', '-o', "$out\base.apk", '-I', $androidJar,
  '--manifest', "$out\AndroidManifest.xml", '--java', "$out\gen", '--proguard', "$out\aapt.pro",
  '--min-sdk-version', $MinSdk, '--target-sdk-version', $TargetSdk,
  '--version-code', $VersionCode, '--version-name', $VersionName) + $extra + @("$out\res.zip"))

# 4. Java
$src = @(Get-Sources "$here\src") + @(Get-Sources "$out\gen")
if ($Debug) { $src += @(Get-Sources "$here\debug\src") + "$here\test\Recording.java" }
$cp = (@($androidJar) + $libs) -join ';'
Invoke-Tool $javac (@('--release', '11', '-encoding', 'UTF-8', '-Xlint:-options', '-nowarn',
  '-cp', $cp, '-d', "$out\classes") + $src)
Invoke-Tool "$Jdk\bin\jar.exe" @('cf', "$out\app.jar", '-C', "$out\classes", '.')

# 5. Pruebas en Java: clases originales y clases pasadas por r8
$r8 = @('-Xmx2g', '-cp', "$bt\lib\d8.jar", 'com.android.tools.r8.R8', '--release')
if (-not $Debug) {
  Invoke-Tool $javac @('--release', '11', '-encoding', 'UTF-8', '-Xlint:-options',
    '-cp', "$out\classes;$cp", '-d', "$out\test", "$here\test\Recording.java", "$here\test\PenTest.java")
  $core = "$out\core.jar"
  Push-Location "$out\classes"
  try {
    $names = @(Get-ChildItem 'io\github\biopeat\pluma' -Filter 'Pen*.class' |
      ForEach-Object { "io/github/biopeat/pluma/$($_.Name)" })
    Invoke-Tool "$Jdk\bin\jar.exe" (@('cf', $core) + $names)
  } finally { Pop-Location }
  Invoke-Tool $java ($r8 + @('--classfile', '--lib', $androidJar, '--pg-conf', "$here\proguard.pro",
    '--pg-conf', "$here\test\test.pro", '--output', "$out\testr8.jar", $core) + $libs)
  $data = "$here\test\nvp_datatest.txt"
  $main = 'io.github.biopeat.pluma.PenTest'
  $a = & $java -cp ((@("$out\test", "$out\classes") + $libs) -join ';') $main $data
  if ($LASTEXITCODE -ne 0) { throw 'Fallan las pruebas' }
  $b = & $java -cp "$out\test;$out\testr8.jar" $main $data
  if ($LASTEXITCODE -ne 0) { throw 'Fallan las pruebas tras r8' }
  if ($a -ne $b) { throw 'r8 cambia lo que se envia a la pluma' }
  Write-Host "Pruebas: $a"
}

# 6. r8, empaquetado, alineado y firma
Invoke-Tool $java ($r8 + @('--min-api', $MinSdk, '--lib', $androidJar, '--pg-conf', "$here\proguard.pro",
  '--pg-conf', "$out\aapt.pro", '--pg-map-output', "$out\mapping.txt",
  '--output', "$out\dex", "$out\app.jar") + $libs)
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::Open("$out\base.apk", 'Update')
try {
  $pack = @(@('classes.dex', "$out\dex\classes.dex"), @('META-INF/NOTICE', "$here\NOTICE"),
    @('META-INF/LICENSE', "$here\LICENSE-2.0.txt"))
  foreach ($f in $pack) {
    $entry = $zip.CreateEntry($f[0], 'Optimal')
    $entry.LastWriteTime = [DateTimeOffset]'1981-01-01T00:00:00Z'
    $bytes = [IO.File]::ReadAllBytes($f[1])
    $s = $entry.Open()
    $s.Write($bytes, 0, $bytes.Length)
    $s.Dispose()
  }
} finally { $zip.Dispose() }
Invoke-Tool "$bt\zipalign.exe" @('-f', '4', "$out\base.apk", "$out\aligned.apk")

# La clave vive fuera del repo. Si se pierde, los moviles no aceptan actualizaciones.
$keyDir = Join-Path $env:USERPROFILE '.biopeat'
$ks = Join-Path $keyDir 'pluma.keystore'
$pw = Join-Path $keyDir 'pluma-keystore.txt'
if ((Test-Path $ks) -ne (Test-Path $pw)) { throw "Falta la clave o su contrasena en $keyDir" }
if (-not (Test-Path $ks)) {
  New-Item -ItemType Directory -Force $keyDir | Out-Null
  $rnd = New-Object byte[] 24
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($rnd)
  [IO.File]::WriteAllText($pw, ([BitConverter]::ToString($rnd) -replace '-', '').ToLower(), $utf8)
  Invoke-Tool "$Jdk\bin\keytool.exe" @('-genkeypair', '-keystore', $ks, '-storetype', 'PKCS12',
    '-storepass:file', $pw, '-alias', 'pluma', '-keyalg', 'RSA', '-keysize', '3072',
    '-validity', '10950', '-dname', 'CN=BioPeat')
}
$apk = "$out\biopeat-pluma.apk"
Invoke-Tool $java @('-jar', "$bt\lib\apksigner.jar", 'sign', '--ks', $ks, '--ks-pass', "file:$pw",
  '--ks-key-alias', 'pluma', '--v4-signing-enabled', 'false', '--out', $apk, "$out\aligned.apk")
Invoke-Tool $java @('-jar', "$bt\lib\apksigner.jar", 'verify', $apk)
if (-not $Debug) {
  $dest = Join-Path (Split-Path (Split-Path $here)) 'assets\pluma'
  New-Item -ItemType Directory -Force $dest | Out-Null
  Copy-Item $apk $dest -Force
  $apk = Join-Path $dest 'biopeat-pluma.apk'
}
Write-Host "$apk  $((Get-Item $apk).Length) bytes"
Write-Host "SHA-256 $((Get-FileHash $apk -Algorithm SHA256).Hash.ToLower())"
