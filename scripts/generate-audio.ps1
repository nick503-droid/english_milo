# Legacy Zira generator. The shipped voice uses scripts/generate-natural-audio.py.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$miloVoice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$miloVoice.SelectVoice('Microsoft Zira Desktop')
$miloVoice.Rate = -1
$miloFormat = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$miloManifest = Get-Content -LiteralPath 'tmp/audio-manifest.json' -Raw | ConvertFrom-Json
foreach ($miloEntry in $miloManifest) {
  $miloPath = Join-Path (Get-Location) ('public/audio/' + $miloEntry.id + '.wav')
  if (Test-Path -LiteralPath $miloPath) { continue }
  $miloVoice.SetOutputToWaveFile($miloPath, $miloFormat)
  $miloVoice.Speak($miloEntry.text)
  $miloVoice.SetOutputToNull()
}
$miloVoice.Dispose()
Write-Output ('Audios locales: ' + (Get-ChildItem -LiteralPath public/audio -Filter '*.wav').Count)
