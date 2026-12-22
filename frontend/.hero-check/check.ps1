Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaClip,Windows.Media.Editing,ContentType=WindowsRuntime]
$null=[Windows.Media.Editing.MediaComposition,Windows.Media.Editing,ContentType=WindowsRuntime]
function Resolve-Operation($op,$t){
$m=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.IsGenericMethod -and $_.GetGenericArguments().Count -eq 1} | Select-Object -First 1
$m.MakeGenericMethod($t).Invoke($null,@($op)).GetAwaiter().GetResult()
}
$f=Resolve-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync("$PWD\public\images\surgeon.mp4")) ([Windows.Storage.StorageFile])
$c=Resolve-Operation ([Windows.Media.Editing.MediaClip]::CreateFromFileAsync($f)) ([Windows.Media.Editing.MediaClip])
$comp=New-Object Windows.Media.Editing.MediaComposition
$comp.Clips.Add($c)
foreach($i in 0,3,6){
$s=Resolve-Operation ($comp.GetThumbnailAsync([timespan]::FromSeconds($i),480,253,0)) ([Windows.Graphics.Imaging.ImageStream,Windows.Graphics.Imaging,ContentType=WindowsRuntime])
$out=[IO.File]::Create("$PWD\.hero-check\shot$i.jpg")
[IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s).CopyTo($out)
$out.Dispose()
}
