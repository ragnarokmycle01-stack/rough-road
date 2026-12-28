param(
 [string]$SdkRoot=$env:ANDROID_HOME,
 [string]$JdkRoot=$env:JAVA_HOME
)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$local=Join-Path $root '../moonbeam-dash/android/.local/tools'
if(!$SdkRoot){$SdkRoot=Join-Path $local 'sdk'}
if(!$JdkRoot){$JdkRoot=(Get-ChildItem -LiteralPath $local -Directory -Filter 'jdk-17*' | Select-Object -First 1).FullName}
$env:JAVA_HOME=$JdkRoot
$bt=Join-Path $SdkRoot 'build-tools/35.0.0'
$platform=Join-Path $SdkRoot 'platforms/android-35/android.jar'
$build=Join-Path $PSScriptRoot 'build'
$assets=Join-Path $root '.review/site'
$classes=Join-Path $build 'classes'
$keyDir=Join-Path $env:LOCALAPPDATA 'RoughRoad/Signing'
$key=Join-Path $keyDir 'release.p12'
$protected=Join-Path $keyDir 'release.dat'
$apk=Join-Path $root 'Rough-Road.apk'
function RunTool([string]$tool,[string[]]$options){
 & $tool @options
 if($LASTEXITCODE -ne 0){throw "Build failed in $tool"}
}
New-Item -ItemType Directory -Force -Path $assets,$classes,$keyDir | Out-Null
if(!(Test-Path "$assets/index.html")){throw "Build Pages first."}
RunTool "$bt/aapt2.exe" @('compile','--dir',"$PSScriptRoot/res",'-o',"$build/resources.zip")
RunTool "$bt/aapt2.exe" @('link','-o',"$build/unsigned.apk",'-I',$platform,'--manifest',"$PSScriptRoot/AndroidManifest.xml",'-A',$assets,"$build/resources.zip")
RunTool "$JdkRoot/bin/javac.exe" @('--release','8','-encoding','UTF-8','-classpath',$platform,'-d',$classes,"$PSScriptRoot/src/GameActivity.java")
RunTool "$JdkRoot/bin/jar.exe" @('--create','--file',"$build/classes.jar",'-C',$classes,'.')
RunTool "$bt/d8.bat" @('--min-api','26','--lib',$platform,'--output',$build,"$build/classes.jar")
Push-Location $build
try{RunTool "$bt/aapt.exe" @('add','unsigned.apk','classes.dex')}finally{Pop-Location}
$archive=[IO.Compression.ZipFile]::Open("$build/unsigned.apk",[IO.Compression.ZipArchiveMode]::Update)
try{
 foreach($entry in @($archive.Entries)){
  if(!$entry.FullName.StartsWith('assets/') -or !$entry.FullName.Contains('\')){continue}
  $path=$entry.FullName.Replace('\','/')
  $entry.Delete()
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,(Join-Path $assets $path.Substring(7)),$path) | Out-Null
 }
}finally{$archive.Dispose()}
RunTool "$bt/zipalign.exe" @('-f','4',"$build/unsigned.apk","$build/aligned.apk")
if(!(Test-Path $protected)){
 if(Test-Path $key){throw 'Existing signing key requires its protected password.'}
 $bytes=New-Object byte[] 40
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
 $rng.GetBytes($bytes)
 $rng.Dispose()
 [Convert]::ToBase64String($bytes) | ConvertTo-SecureString -AsPlainText -Force | ConvertFrom-SecureString | Set-Content $protected
}
$secure=ConvertTo-SecureString (Get-Content $protected -Raw).Trim()
$env:RR_SIGN=([Net.NetworkCredential]::new('',$secure)).Password
try{
 if(!(Test-Path $key)){
  RunTool "$JdkRoot/bin/keytool.exe" @('-genkeypair','-alias','roughroad','-storetype','PKCS12','-keystore',$key,'-storepass:env','RR_SIGN','-keypass:env','RR_SIGN','-keyalg','RSA','-keysize','3072','-validity','11000','-dname','CN=Rough Road Android')
 }
 RunTool "$bt/apksigner.bat" @('sign','--ks',$key,'--ks-key-alias','roughroad','--ks-pass','env:RR_SIGN','--key-pass','env:RR_SIGN','--out',"$build/Rough-Road.apk","$build/aligned.apk")
}finally{Remove-Item Env:RR_SIGN}
RunTool "$bt/apksigner.bat" @('verify','--verbose',"$build/Rough-Road.apk")
RunTool "$bt/zipalign.exe" @('-c','4',"$build/Rough-Road.apk")
Copy-Item -LiteralPath "$build/Rough-Road.apk" -Destination $apk -Force
Get-FileHash -LiteralPath $apk


$archive=[IO.Compression.ZipFile]::OpenRead($apk)
try{
 $base=(Resolve-Path $assets).Path
 $count=0
 foreach($file in Get-ChildItem $base -File -Recurse){
  $name='assets/'+$file.FullName.Substring($base.Length+1).Replace('\','/')
  $entry=$archive.GetEntry($name)
  if(!$entry){throw "Missing asset $name"}
  $stream=$entry.Open()
  try{$hash=(Get-FileHash -InputStream $stream).Hash}finally{$stream.Dispose()}
  if($hash -ne (Get-FileHash $file.FullName).Hash){throw "Incorrect asset $name"}
  $count++
 }
 Write-Output "Verified $count game files"
}finally{$archive.Dispose()}
