 = Get-Content -LiteralPath 'C:\tmp\landing\components\filter-sidebar.tsx' -Raw
 =  -replace '(?s)<aside className=\{\s*fixed lg:static top-0 left-0 h-full w-80 bg-background border-r z-50 p-6\s*transform transition-transform duration-300 ease-in-out\s*\s*lg:block\s*\}', '<aside className=\
fixed
lg:static
top-0
left-0
h-full
w-80
bg-background
border-r
z-50
p-6
transform
transition-transform
duration-300
ease-in-out
lg:block\>'
Set-Content -LiteralPath 'C:\tmp\landing\components\filter-sidebar.tsx' -Value 
