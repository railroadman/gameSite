$outputFile = "dev.out"
$errorFile = "dev.err"

Write-Host "Starting dev server..."
$process = Start-Process -NoNewWindow -PassThru -FilePath "npm" -ArgumentList "run", "dev" -RedirectStandardOutput $outputFile -RedirectStandardError $errorFile

Write-Host "Started with PID $($process.Id)"
Write-Host "Waiting 10 seconds for server to start..."
Start-Sleep -Seconds 10

Write-Host "Testing API..."
# Make a request using the basket ID from localStorage (need to read localStorage file, not possible)
# Instead, generate a new basket ID
$basketId = [guid]::NewGuid().ToString()
$body = @{
    gameId = "1"
    quantity = 1
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/basket" -Method Post -Headers @{ "X-Basket-Id" = $basketId } -Body $body -ContentType "application/json"
    Write-Host "Success: $($response | ConvertTo-Json -Depth 5)"
} catch {
    Write-Host "Error: $($_.Exception.Message)"
    Get-Content $outputFile -Tail 20
    Get-Content $errorFile -Tail 20
}

Write-Host "Stopping dev server..."
Stop-Process -Id $process.Id -Force
Remove-Item $outputFile -ErrorAction SilentlyContinue
Remove-Item $errorFile -ErrorAction SilentlyContinue