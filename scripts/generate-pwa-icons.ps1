Add-Type -AssemblyName System.Drawing

$workspace = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
function New-IslandIcon([int]$size, [string]$name) {
  $bitmap = New-Object System.Drawing.Bitmap($size, $size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $scale = $size / 512
  $graphics.ScaleTransform($scale, $scale)
  $graphics.Clear([System.Drawing.Color]::FromArgb(78, 181, 244))
  $yellow = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 224, 91))
  $green = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(78, 208, 149))
  $sand = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(247, 214, 106))
  $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
  $graphics.FillEllipse($green, 70, 305, 372, 148)
  $graphics.FillEllipse($sand, 105, 335, 302, 105)
  $star = [System.Drawing.PointF[]]@([System.Drawing.PointF]::new(256,56),[System.Drawing.PointF]::new(276,111),[System.Drawing.PointF]::new(335,113),[System.Drawing.PointF]::new(288,149),[System.Drawing.PointF]::new(305,205),[System.Drawing.PointF]::new(256,173),[System.Drawing.PointF]::new(207,205),[System.Drawing.PointF]::new(224,149),[System.Drawing.PointF]::new(177,113),[System.Drawing.PointF]::new(236,111))
  $graphics.FillPolygon($yellow, $star)
  $left = [System.Drawing.PointF[]]@([System.Drawing.PointF]::new(90,228),[System.Drawing.PointF]::new(255,246),[System.Drawing.PointF]::new(255,393),[System.Drawing.PointF]::new(95,360))
  $right = [System.Drawing.PointF[]]@([System.Drawing.PointF]::new(422,228),[System.Drawing.PointF]::new(257,246),[System.Drawing.PointF]::new(257,393),[System.Drawing.PointF]::new(417,360))
  $graphics.FillPolygon($white, $left); $graphics.FillPolygon($white, $right)
  $graphics.Dispose()
  $path = Join-Path $workspace "public\$name"
  $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bitmap.Dispose(); $yellow.Dispose(); $green.Dispose(); $sand.Dispose(); $white.Dispose()
}

New-IslandIcon 192 'pwa-192.png'
New-IslandIcon 512 'pwa-512.png'
New-IslandIcon 180 'apple-touch-icon.png'
