param([switch]$Check)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$folder = Join-Path $root 'docs/content-revision/round-253'
$cases = (Get-Content -Raw -Encoding utf8 (Join-Path $folder 'CASE-REGISTER.json') | ConvertFrom-Json -AsHashtable).cases
$builder = [Text.StringBuilder]::new()
function Add-Line([string]$value) { [void]$builder.Append($value).Append([char]10) }
function Enc([string]$value) { [Net.WebUtility]::HtmlEncode($value) }
function Add-Items([string]$title, $items) {
    if ($items.Count) { Add-Line ('<p><strong>' + (Enc $title) + '</strong> <span class="ids" dir="ltr">' + (Enc ($items -join ', ')) + '</span></p>') }
}
function Report-Section([string]$file) {
    $body = (ConvertFrom-Markdown -Path (Join-Path $folder $file)).Html
    return [regex]::Replace($body, 'href="([^"]+)"', {
        param($match)
        $target = [Net.WebUtility]::HtmlDecode($match.Groups[1].Value)
        if ($target -match '^(https?:|#)') { return $match.Value }
        $fragment = ''
        if ($target -match ':(\d+)$') {
            $fragment = '#L' + $Matches[1]
            $target = $target -replace ':\d+$',''
        }
        $absolute = [IO.Path]::GetFullPath([IO.Path]::Combine($folder, $target))
        $relative = [IO.Path]::GetRelativePath($root, $absolute).Replace('\','/')
        'href="https://github.com/Mohsen-shabani1995/RavanPlusGame/blob/main/' + (Enc $relative) + $fragment + '"'
    })
}
Add-Line @'
<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>روان‌پلاس | مرور یکپارچهٔ پرونده‌ها</title><style>
:root{color-scheme:light;--ink:#172c35;--green:#12574e;--line:#d5e4df}*{box-sizing:border-box}body{margin:auto;max-width:1080px;padding:24px clamp(14px,4vw,48px) 70px;background:#fbfaf6;color:var(--ink);font:16px/1.9 Tahoma,Arial,sans-serif}h1,h2,h3{line-height:1.55;color:#173d40}h1{font-size:1.8rem}h2{margin-top:2.1rem}a{color:var(--green);text-underline-offset:.22em}nav{display:flex;flex-wrap:wrap;gap:6px 20px;border-block:1px solid var(--line);padding:10px 0}table{display:block;overflow:auto;border-collapse:collapse;width:100%;font-size:.92rem}th,td{border:1px solid var(--line);padding:8px 10px;vertical-align:top}th{background:#e7f0e9}tr:nth-child(2n){background:#f2f4ef}details{border-bottom:1px solid var(--line);padding:8px 0}summary{cursor:pointer;color:var(--green);font-weight:700}input,select{font:inherit;border:1px solid #879d95;border-radius:6px;padding:4px 8px;max-width:100%}label{display:inline-block;margin:0 0 10px 10px}.ids,code{overflow-wrap:anywhere}article{padding:4px 15px}.ids{font:90%/1.7 Consolas,monospace;display:inline-block}p{margin:.65em 0}#result{color:#48615d}@media print{nav,.filters{display:none}body{max-width:none;padding:0}table{display:table}}
</style><nav aria-label="فهرست"><a href="#overview">گزارش اصلی</a><a href="#cases">جست‌وجوی ۸۵ پرونده</a><a href="#deep">شواهد و آزمون‌ها</a></nav><main><section id="overview">
'@
Add-Line (Report-Section 'README.md')
Add-Line @'
</section><section id="cases"><h2>موارد هر یک از ۸۵ پرونده</h2><p>نام مراجع یا شناسهٔ پرونده را جست‌وجو کنید و روی نام بزنید. اعداد مربوط به پیمایش مرجع نسخهٔ ۲۴۸ هستند. «نیاز به بازخوانی» یافتهٔ قطعیِ بالینی محسوب نمی‌شود.</p><div class="filters"><label>نام یا شناسه <input id="term" type="search" placeholder="مثلاً مهتاب یا CP-19"></label><label>مسیر <select id="track"><option value="">همهٔ مسیرها</option><option value="adult">فردی بزرگسال</option><option value="couples">زوج</option><option value="child">کودک و نوجوان</option></select></label></div><p aria-live="polite" id="result"></p>
'@
$names = @{ adult='فردی';couples='زوج';child='کودک' }
foreach ($c in $cases) {
    $name = Enc $c.name
    Add-Line ('<details class="case" data-track="' + $c.track + '" data-name="' + (Enc ($c.name + ' ' + $c.case)) + '"><summary>' + $name + ' · ' + $names[$c.track] + ' · <bdi>' + $c.case + '</bdi></summary><article>')
    Add-Line ("<p>$($c.sessions) جلسه، $($c.choices) انتخاب. پاسخ مراجعِ خالی $($c.missingReplies.Count)، دلیل سوپرویژنِ خالی $($c.missingSupervision.Count)، فقط دلیل مشترک $($c.sharedExplanationOnly)، درجهٔ ثبت‌نشده $($c.ungradedChoices).</p>")
    Add-Items 'انتخاب‌های بدون پاسخ مراجع' $c.missingReplies
    Add-Items 'انتخاب‌های بدون دلیل سوپرویژن' $c.missingSupervision
    $flagNames = @{sameOpening='آغازهای پی‌درپی یکسان';farewell='بدرقه پیش از نوبت بعد';editorial='احتمال گفتار نویسنده در اتاق';echo='تکرار واکنش در نوبت بعد';childSpeaker='بررسی گوینده در نوبت کودک'}
    foreach ($k in $c.adjacencyCandidates.Keys) { Add-Items $flagNames[$k] $c.adjacencyCandidates[$k] }
    $screens = @($c.clinicalScreen | ForEach-Object { "$($_.turn_id)/$($_.choice_or_null) · $($_.candidate_rule) · $($_.source)" })
    Add-Items 'موارد غربال برای بازبینی متخصص' $screens
    if ($c.usesOnlyEmptyRoom) { Add-Line '<p>در همهٔ نوبت‌های این پرونده، تصویر اتاق خالی نمایش داده شد.</p>' }
    if ($c.noIntakeProfileLine) { Add-Line '<p>کارت پذیرش سطر معرفی شخصی ندارد.</p>' }
    Add-Items 'هفتهٔ منبع و تقویم متفاوت است' @($c.calendarDisagreements | ForEach-Object { $_.session })
    foreach ($g in $c.repeatGroupsToRead) { Add-Items ('بازخوانی متن تکراری، گروه ' + $g.group) $g.locations }
    $histNames = @{preferOptimal='مسیر ترجیح گزینه‌های مناسب';preferNeedsReview='مسیر ترجیح گزینه‌های نیازمند مرور'}
    foreach ($k in $c.histories.Keys) {
        $h=$c.histories[$k]
        Add-Line ('<details><summary>'+$histNames[$k]+'</summary>')
        Add-Line ('<p>جلسه‌های بدون مشاهدهٔ خودکار '+$h.noAutomaticObservation.Count+'، جلسه‌های بدون درجه برای همهٔ انتخاب‌های انجام‌شده '+$h.noSelectedGrade.Count+'، شروع‌های تکراری '+$h.repeatedFirstReport.Count+'.</p>')
        Add-Items 'مشاهدهٔ خودکار خالی' $h.noAutomaticObservation
        Add-Items 'انتخاب‌های انجام‌شده همگی بدون درجه' $h.noSelectedGrade
        Add-Items 'گزارش آغاز تکراری' $h.repeatedFirstReport
        Add-Line '</details>'
    }
    Add-Line '</article></details>'
}
Add-Line '</section><section id="deep"><h2>شواهد بررسی</h2>'
foreach ($part in @(@('اصل اسناد، انتساب گفتار و تبدیل منبع','SOURCE-TO-DIALOGUE.md'),@('آزمون انتخاب‌های واقعی و مسیر ثبت','RUNTIME.md'),@('تغییرات پرونده‌ها، تقویم و گزارش‌های تاریخی','CONTINUITY.md'))) {
    Add-Line ('<details><summary>' + $part[0] + '</summary><article>' + (Report-Section $part[1]) + '</article></details>')
}
Add-Line @'
</section></main><script>
const term=document.getElementById('term'),track=document.getElementById('track'),cases=[...document.querySelectorAll('.case')];
const normalize=s=>s.toLowerCase().replaceAll('ي','ی').replaceAll('ك','ک').replace(/[\s\u200c]+/g,'');
function filter(){let n=0;for(const row of cases){row.hidden=!(normalize(row.dataset.name).includes(normalize(term.value))&&(!track.value||row.dataset.track===track.value));if(!row.hidden)n++;}document.getElementById('result').textContent=n.toLocaleString('fa-IR')+' پرونده';}
term.addEventListener('input',filter);track.addEventListener('change',filter);filter();
</script></html>
'@
$page = $builder.ToString().Replace("`r`n","`n")
$out = Join-Path $folder 'REPORT.fa.html'
if ($Check) {
    if ([IO.File]::ReadAllText($out) -cne $page) { throw 'Stored HTML differs from audit sources' }
} else { [IO.File]::WriteAllText($out,$page,[Text.UTF8Encoding]::new($false)) }
