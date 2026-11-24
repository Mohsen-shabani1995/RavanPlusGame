"""Build the Persian review campaign from the archived Word transcriptions.

Every displayed branch cites a source block. Original documents, alternate identities,
non-interactive summaries and ambiguous reactions remain in the intake for comparison.
Run from any directory with Python 3.10 or newer. No third-party libraries are used.
"""
import argparse
import json
import re
from collections import Counter, defaultdict
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
INTAKE = ROOT / "docs/content-revision/gemini-intake-2026-11-23"
OUT = ROOT / "prototypes/phase-01-foundation/public/campaign-data"
TRACKS = {"adult": "درمان فردی بزرگسال", "couples": "زوج‌درمانی", "child": "کودک و نوجوان"}
PREFIX = {"adult": "AD", "couples": "CP", "child": "CH"}
ADULT = [
    [215], [217, 156], [220, 194, 167], [121, 143], [130, 125],
    [85, 152, 128], [93, 117, 166], [99, 81, 146], [73], [78, 103, 79],
    [124, 148, 91], [96, 90, 113], [259, 89, 76], [80, 74, 57], [83, 138, 100],
    [108, 58, 61], [67, 66, 54], [261, 65, 186], [68, 55, 62], [92, 95, 132],
    [64, 71, 69], [75, 70, 63], [188, 59, 77], [136, 118, 105], [94, 87, 86],
]
COUPLES = [
    [204,242], [202,228], [227,209], [221,225], [203,212], [229,201], [235,253], [246,248],
    [249,213], [196,216], [224,234], [183,193], [168,219], [250,210], [211,233], [232,195],
    [239,245], [255,256], [218,238], [223,257], [230,226], [190,180], [237,206], [178,141],
    [139,106], [173,174], [184,207], [153,145], [134,171], [214,199], [129,114], [160,111],
]
CHILD = [
    [107,126], [182,104], [142,127], [122,131], [162,187], [149,158], [176,137], [115,88],
    [110,165], [161,102], [154,155], [177,191], [170,258], [150,133], [163,157], [159,147],
    [181,98], [192,123], [144,205], [185,198], [169,175], [197,189], [151,101], [97,116],
    [179,200], [140,84], [135,109], [72,112],
]
TITLES = {
    "adult": "نیلوفر|آرش|رها|کیان|مهتاب|روژان|فرهاد|شیوا|کامران|مهین|نیما|پریسا|سامان|نگار|حمید|مریم|کیارش|لاله|نازنین|بهرام|سروش|مهسا|امیررضا|پویان|الهام".split("|"),
    "couples": "آرش و نگار|سارا و کیان|امیرحسین و نگین|فرهاد و بهاره|مهرداد و الهام|شهاب و غزل|پدرام و سپیده|نیما و پریا|کامران و لاله|سهیل و مریم|امیر و شیوا|فرشاد و سحر|آرمان و دنیا|حسین و مونا|پارسا و هستی|مهران و آزاده|سینا و پگاه|احسان و ترانه|شروین و مهسا|کاوه و آیدا|محمود و لیلا|دانیال و هستی|رضا و مهناز|سیاوش و نرگس|بهنام و سپیده|رامین|سمیرا|فرشید و یاسمن|فرید و نازنین|سامان و گلناز|مهشید|پیام".split("|"),
    "child": "رایان|آرتین|باران|کیان|هلیا|طاها|بردیا|آوا|ماهان|پارسا|دانیال|یاسمن|سروش|امیرعلی|پویا|ترنم|سوگند|مانی|آرشام|مهتاب|کیانا|امیررضا|سینا|ستایش|شاهین|رادین|نگار|سپهر".split("|"),
}
PLANNED = {
    "adult": [7,8,12,8,6,12,14,13,2,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
    "couples": [3,4,5,6,8,8,10,10,10,8,12,10,12,12,8,8,14,16,10,10,15,12,15,5,5,8,10,4,6,12,8,6],
    "child": [4,5,5,6,8,12,10,8,10,8,8,10,10,10,12,8,10,8,10,12,12,12,5,6,12,6,10,12],
}
CHAPTERS = {
    "adult": [1]*5+[2]*5+[3]*4+[4]*2+[5]*2+[6]*2+[7,8,9,10,11],
    "couples": [1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,11,12,12,13,14,14,14,14,15,15],
    "child": [n for n in range(1,15) for _ in range(2)],
}
ALTERNATES = {"CP-01":[208],"CP-09":[243,252],"CP-10":[222,251],
              "CP-11":[236,247,172,164],"CP-12":[240,260],"CP-13":[244,241],
              "AD-02":[60],"AD-03":[53],"AD-04":[56]}
ORDINALS = "اول دوم سوم چهارم پنجم ششم هفتم هشتم نهم دهم یازدهم دوازدهم سیزدهم چهاردهم پانزدهم شانزدهم هفدهم هجدهم نوزدهم بیستم".split()
NUM = r"(?:\d+|" + "|".join(sorted(ORDINALS, key=len, reverse=True)) + r")"
def number(s):
    return int(s) if s.isdecimal() else ORDINALS.index(s) + 1

PREFIXES = re.compile(r"^[\s\ufeff\u200e\u200f\uec02\uec03#*•▪●\-–—]+")
def tidy(s):
    return PREFIXES.sub("", s).replace("\uec02","").replace("\uec03","").strip()

def unnumber(s):
    return re.sub(r"^(?:\d+[.)٫]\s+|[۱-۹]️⃣\s*)","",tidy(s))

TURN = re.compile(r"^(?:(?:جلسه\s*("+NUM+r")\s*[-–—:/،|.]\s*)?(?:نوبت|دور|چرخش|چرخه|گام گفت‌وگو)(?:\s+بالینی)?\s*[:#]?\s*("+NUM+r"))(?=$|[\W_])")
SESSION = re.compile(r"جلس[هۀ](?:‌ی|ٔ)?\s*("+NUM+r")(?=$|[\W_])")
CODE = r"(?:[A-D]|الف|[بجد])"
CHOICE = re.compile(r"^(?:\[)?(?:(?:گزینه(?:‌ی)?|Option)\s*)?("+CODE+r")(?=\s*[:.)\]،\-–—]|\s*\(|\s*$)\s*(?:[).\]،]\s*)?(?:\(([^)]*)\)\s*)?(?:[:：.\-–—]+\s*)?(.*)$",re.I)
RESPONSE = re.compile(r"^(?:در صورت|درصورت|با|اگر|برای|واکنش|پاسخ|انتخاب|بر اساس|پیامد|تغییرات|نتیجه|به)\s+[^:：]{0,78}?\b("+CODE+r")\b[^:：]{0,42}(?:[:：]\s*(.*)|$)",re.I)
CLIENT = re.compile(r"^(?:دیالو[گgک]|گفت[‌ -]?[وواع]?‌?گوی|گفتگو[ی]?|گفته|صحبت|جمله آغازین)(?=\s|[:：])")
FEEDBACK = re.compile(r"^(?:بازخورد|سوپرویژن سه|نظارت سه|تحلیل سه|تحلیل بالینی|تحلیل و بازخورد|ارزیابی نظارتی|تحلیل سوپروایزر)[^:]{0,100}(?:لایه|شعبانی|سوپروایزر)")
STATES = re.compile(r"^(?:State\b|[A-Za-z][A-Za-z_0-9]+\s*[:=]|[{}`]|[\[\"'][a-z_]+|(?:اثر بر پرونده|وضعیت متغیر|تغییر(?:ات)? (?:متغیر|وضعیت|حالت)|متغیرها|اثرات? (?:وضعیت|متغیر)|پیامد وضعیت))",re.I)
INTERNAL = re.compile(r"(?:[|؛(;،\s]*(?:تغییر(?:ات)? (?:متغیر|وضعیت)|متغیرها(?:ی وضعیت)?|[A-Za-z]+_[A-Za-z_]+\s*[:=]|[A-Za-z][A-Za-z ]{1,28}:\s*[+\-]?\d|(?:وضعیت|پیامد)\s*:|[A-Za-z]+_[A-Za-z_]+\s*[+\-]=?)).*$",re.I)
SUPERVISION = re.compile(r"^(?:(?:بخش|قسمت)\s*[^:]{0,18}[:.\-—]\s*)?(?:جلسه(?:[‌ ]ی)?\s+(?:تعاملی\s+)?سوپرویژن|سوپرویژن(?: تعاملی| بالینی| با دکتر)|چک[‌ -]?لیست (?:سوپرویژن|پرونده)|پایان[‌ ]های سه[‌ ]گانه|پایان[‌ ]های احتمالی)")
ALPHA = dict(zip(["الف","ب","ج","د"],"ABCD"))

def clean(s):
    s = INTERNAL.sub("",s).strip(" |")
    # Source state deltas sometimes use Persian variable names inside parentheses.
    s = re.sub(r"[\s(|؛]+[^«(]{0,35}:\s*[+\-−]\s*\d.*$","",s)
    s=re.sub(r"[\s(]*(?:تغییر|مقدار)\s+(?:متغیر|امتیاز)[^«]*$","",s)
    s=re.sub(r"\s*\((?:(?:ثبت|متغیر|امتیاز|وضعیت|شاخص)\s*[:=]|[a-z]+_[a-z_]+)[^)]*\)","",s)
    return s.strip(" \t|")

def read_file(fid):
    return (INTAKE/"text"/f"{fid}.txt").read_text(encoding="utf-8-sig").splitlines()

def quality(label):
    for pattern, result in [(r"آسیب|زودهنگام|شتاب","harmful"),(r"دام|تله|نامناسب|نامطلوب|غیر[ ‌]?استاندارد|نادرست","pitfall"),
                            (r"ناقص|ناکامل|نسبی","partial"),(r"بهینه|استاندارد|انتخاب صحیح|انتخاب درست|بهترین|مطلوب|انتخاب برتر|انتخاب ساختاری","optimal")]:
        if re.search(pattern,label):
            return result
    return None

def scan_markers(lines):
    """Identify actual session headers, turn headers, and non-session appendices."""
    events = []
    for i,raw in enumerate(lines):
        s=unnumber(raw)
        t=TURN.match(s)
        if t:
            events.append((i,"turn",t))
        elif SUPERVISION.match(s) or re.match(r"^(?:بخش|قسمت)\s*[^:]{0,12}[:：]\s*[^:]{0,30}(?:پایان‌های سه|سوپرویژن تعاملی|گزارش پایان)",s):
            events.append((i,"stop",None))
        elif s.startswith(("جلسه","جلسۀ","بخش","قسمت","ادامه بخش","گزارش جامع جلسه")):
            sm=SESSION.search(s)
            if sm and not (" تا " in s[sm.start():sm.end()+5] or re.search(r"^جلسه (?:بعد|پیش|قبل|درمانی|سوپرویژن)",s)):
                events.append((i,"session",sm))
    return events

def parse_turn(lines, fid, start, end, turn_id):
    heading=unnumber(lines[start])
    options={}
    prompts=[]
    supervisor=[]
    unassigned_reactions=[]
    last=None
    mode="pre"
    pending=None
    context=[]
    source=f"{fid}:{start+1}-{end}"
    segment=[]
    for raw in lines[start+1:end]:
        # Some DOCX paragraphs concatenate the end of one table cell with the next heading.
        chunks=re.split(r"(?<=[.،!»)؟])\s*(?=(?:دیالو[گg] [^:]{1,35}:|(?:۴|چهار) گزینه پاسخ درمانگر|واکنش [^:]{1,45} و تغییر|بازخورد [۳3]لایه))",raw)
        segment.extend(chunks)
    for raw in segment:
        s=unnumber(raw)
        if not s: continue
        branch_feedback = re.match(r"^انتخاب (?:گزینه )?([A-D])\s*[|｜]\s*بازخورد سوپرویژنی",s)
        if branch_feedback and branch_feedback[1] in options:
            last=branch_feedback[1]
            mode="branchFeedback"
            pending=None
            continue
        if mode=="branchFeedback":
            if s.startswith(("تحلیل بالینی:", "تحلیل تکنیکی:", "تحلیل فنی:")):
                existing=options[last]["feedback"]
                options[last]["feedback"]="\n".join(filter(None,[existing,s]))
            if s.startswith(("واکنش","پاسخ")):
                mode="responses"
            else:
                continue
        if FEEDBACK.search(s) or (options and re.match(r"^لایه\s*[۱1اول]+\s*[(:(]",s)):
            mode="feedback";pending=None
            if s.startswith("لایه"):supervisor.append(s)
            continue
        if mode=="feedback":
            if s.startswith(("بخش ","تمرین تعاملی","پایان جلسه","گزارش ","سناریو","جلسات ","چک‌لیست","جمع‌بندی جلسه","آموزش پروتکل")) or len(supervisor)>=9:
                break
            supervisor.append(s)
            continue
        if re.match(r"^(?:چهار|۴|4)?\s*گزینه(?:‌های|‌ها| های| ها| پاسخ| درمانگر| کارآموز)|^انتخاب[‌ ]های درمانگر|^گزینه\s*پاسخ",s):
            mode="choices";pending=None;continue
        if re.match(r"^(?:تحلیل بالینی و بازخورد|راهبرد درمان|هدف درمانی|رویکرد درمان|استراتژی درمان|موقعیت|شرح موقعیت|توصیف صحنه)",s):
            if mode=="pre" and ":" in s:context.append(s.split(":",1)[1].strip())
            pending=None;continue
        if (CLIENT.match(s) or re.match(r"^(?:اظهارات مراجع|[^:]{0,30}\(مراجع\)$)",s)) and not options:
            mode="client";pending=None
            if ":" in s:prompts.append(s.split(":",1)[1].strip())
            continue
        if re.match(r"^(?:واکنش|پاسخ|انتخاب مراجع|پیامد)[^:]{0,100}(?:متغیر|هر\s*[۴4]|به گزینه‌ها|گزینه‌ها\)|به هر|و پیامد|و تغییر|وضعیت برای|اختصاصی.*انشعابی)",s) and not RESPONSE.match(s):
            mode="responses";pending=None;continue
        if re.match(r"^(?:تغییر(?:ات)? متغیر|تغییرات وضعیت|جدول وضعیت)",s):
            mode="state";pending=None;continue
        if STATES.match(s) and not re.match(r"^\[Option [A-D]\]",s,re.I):
            pending=None;continue
        if mode=="state":
            # State rows alternate with branch headers in several source tables.
            # No score or variable is interpreted as an authored reaction.
            if re.match(r"^(?:در صورت انتخاب|با انتخاب|انتخاب\s+(?:گزینه\s+)?[A-D]\b|واکنش به|پاسخ\s+(?:[A-D]|به|گزینه [A-D]))",s):
                mode="responses"
            else:
                continue
        if mode=="choices":
            label=re.match(r"^پاسخ\s+([A-D])(?=\s*[:.(])",s)
            if label and label[1] not in options:s=s.removeprefix("پاسخ").lstrip()
        # In tables, an evaluative cell follows the therapist's quoted option.
        if last and re.match(r"^(?:نامناسب|مناسب|بهینه|ناقص|آسیب‌زا|تله رایج)\s*:",s):
            options[last]["feedback"]=s
            rank=quality(s.split(":")[0])
            if rank:options[last].setdefault("quality",rank)
            pending=None;continue
        response=RESPONSE.match(s)
        if response and options:
            code=ALPHA.get(response[1],response[1].upper())
            if code in options:
                last=code;mode="responses";pending="reply"
                if response[2] and not STATES.match(response[2].strip()):
                    reaction=clean(response[2])
                    if reaction:options[code]["reply"]=reaction
                rank=quality(s.split(":",1)[0])
                if rank:options[code].setdefault("quality",rank)
            continue
        match=CHOICE.match(s)
        if match:
            rawcode,label,body=match.groups()
            code=ALPHA.get(rawcode,rawcode.upper())
            body=re.sub(r"^\s*(?:->|>|→|:|\])\s*","",body)
            if code in options:
                last=code;pending="reply"
                reaction=clean(body)
                if reaction and not STATES.match(body.strip()):
                    options[code]["reply"]=reaction
            else:
                mode="choices";last=code;pending="text"
                options[code]={"id":code,"text":clean(body),"reply":"","feedback":""}
            rank=quality(label or "")
            if rank and code in options:options[code]["quality"]=rank
            continue
        if last and re.match(r"^(?:پاسخ|واکنش)\s+[^:]{0,38}:",s):
            reaction=clean(s.split(":",1)[1])
            # Repeated option / named reply pairs are explicitly linked by the
            # table layout. A single reply after the complete list is ambiguous.
            interleaved=mode=="choices" and (len(options)<4 or any(opt["reply"] for key,opt in options.items() if key!=last))
            if reaction and (interleaved or (mode=="responses" and pending=="reply")):
                options[last]["reply"]=reaction
            elif reaction:
                # An unlabelled line after four options does not establish which
                # option prompted it. Keep it for review without attributing it.
                unassigned_reactions.append(reaction)
            pending=None;continue
        if last and pending:
            if not options[last][pending]:
                options[last][pending]=clean(s)
            elif pending=="reply" and re.match(r"^[\u0600-\u06ff‌ ]{2,35}\s*[:(]",s):
                options[last]["reply"]+="\n"+clean(s)
            pending=None if pending=="text" else pending
            continue
        if mode=="client" or (mode=="pre" and (":" in s or "«" in s)):
            prompts.append(s)
    options=[opt for opt in options.values() if opt["text"]]
    if len(options)<2: return None
    for opt in options:
        # A source reaction may be a behavioural description or a teaching note.
        # Only typographically explicit speech can safely be attributed verbatim.
        if opt["reply"]:
            opt["replyKind"]="speech" if any(mark in opt["reply"] for mark in ["«",'"','“']) else "observation"
        if re.match(r"^(اعتباربخشی|اعتبارسنجی|ارجاع|مواجهه|پیشنهاد|آموزش|توصیه|پذیرش|هشدار|تأیید|تایید|تبیین|توضیح|سنجش|بررسی|گوش دادن|استفاده|همدلی)(?:‌|\s)",opt["text"]):
            opt["choiceKind"]="action"
    client="\n".join(clean(s) for s in prompts if clean(s))
    original_opening=client
    if client.startswith("درمانگر:"):
        scripted_option=next((o for o in options if o["text"].startswith("(") and "متن بالا" in o["text"]),None)
        if scripted_option:
            scripted_option["text"]=client.partition(":")[2].strip()
            context.insert(0,heading.partition(":")[2].strip() or heading)
            client=""
    result={"id":turn_id,"title":heading,"client":client,"source":source,
            "options":options,"feedback":"\n".join(supervisor)}
    if unassigned_reactions: result["unassignedSourceReactions"]=unassigned_reactions
    if not client and context: result["direction"]=context[0]
    if re.search(r"(?:مرور|پیگیری|بررسی).{0,30}(?:تمرین|تکلیف|تکالیف|پنج.حالت|۵.وضعیت)",heading+" "+' '.join(context)):
        result["kind"]="homeworkReview"
    cue=original_opening+" "+heading
    if result.get("kind") or re.search(r"انجام داد|انجام شد|انجامش داد|تمرین.{0,45}(?:امتحان کردم|اجرا کردم)|تکالیف.{0,35}(?:کامل|موفق)|بهتر (?:شد|شده)|بهبود (?:یافت|پیدا)|پیشرفت|موفقیت|توانستم|تونستم|کمتر شده|گزارش هفته|نتیجه آزمایش|(?:تثبیت|مرور) دستاورد|جمع‌بندی مسیر",cue):
        result["conditional"]=True
    return result


HOMEWORK_STATES=("completed","partial","not_done","declined","unknown")

def homework_review(lines, start, end, fid):
    record={"source":f"{fid}:{start+1}-{end}","prompt":"","branches":{},"feedback":""}
    branch=None
    feedback=[]
    for line_no, raw in enumerate(lines[start+1:end],start+2):
        line=tidy(raw)
        found=re.match(r"^(?:حالت|شاخه)\s+[^()]{1,16}\(("+ "|".join(HOMEWORK_STATES) +r")\s*[-–—]",line)
        if found:
            branch={"source":f"{fid}:{line_no}"}
            record["branches"][found[1]]=branch
        elif line.startswith("درمانگر:"):
            record["prompt"]=line.partition(":")[2].strip()
        elif branch is not None and line.startswith("پاسخ نیلوفر:"):
            branch["client"]=line.partition(":")[2].strip()
        elif branch is not None and line.startswith("واکنش استاندارد درمانگر:"):
            branch["therapist"]=line.partition(":")[2].strip()
        elif line.startswith(("استدلال بالینی:","استدلال بالینی و ارجاع علمی:")):
            feedback.append(line.partition(":")[2].strip())
    if all(all(record["branches"].get(k,{}).get(f) for f in ["client","therapist"]) for k in HOMEWORK_STATES):
        record["feedback"]="\n".join(feedback)
        return record


def gap_type(lines):
    body="\n".join(lines[1:])
    if re.search(r"^(?:حالت|شاخه)\s+(?:الف|ب|[A-D]|\d)",body,re.M):return "conditionalScene"
    if re.search(r"^(?:درمانگر|پاسخ نیلوفر|نیلوفر)\s*:",body,re.M):return "scriptedScene"
    if len(lines)<4 or re.match(r"نوبت\s+\d+\s+(?:تا|و|—)",lines[0]):return "sourceSummary"
    if re.fullmatch(r"[\d\s+\-−.]+",body):return "scoreTable"
    return "noExtractedChoiceSet"


def source_scene(lines,start,end,fid):
    """Retain authored non-choice narratives without turning conditions into user choices."""
    scene={"source":f"{fid}:{start+1}-{end}","title":tidy(lines[start]),"lines":[]}
    for raw in lines[start+1:end]:
        s=tidy(raw)
        if FEEDBACK.search(s) or s.startswith(("بخش ","چک‌لیست")):break
        if not s or STATES.match(s):continue
        if re.match(r"^(?:شاخه|حالت|درمانگر|گفتگوی درمانگر|توصیف درمانی|پاسخ|واکنش استاندارد|نیلوفر|به شاخه|شرط)",s):
            scene["lines"].append(clean(s))
    return scene


def source_num(value):
    return f"F{value:03}"


def extract_case(track, ordinal, sources, manifest):
    case_id=f"{PREFIX[track]}-{ordinal:02}"
    expected=PLANNED[track][ordinal-1]
    case={"id":case_id,"trackId":track,"title":TITLES[track][ordinal-1],"chapter":CHAPTERS[track][ordinal-1],
          "plannedSessions":expected,"sourceFiles":[source_num(n) for n in sources],
          "alternateSources":[source_num(n) for n in ALTERNATES.get(case_id,[])],
          "clinicalReleaseAllowed":False,"sessions":[],"gaps":[],"reviewFragments":[],"endingReferences":[]}
    refs={}
    session_data={}
    candidates=defaultdict(list)
    homework={}
    scenes=defaultdict(list)
    for n in sources:
        fid=source_num(n)
        lines=read_file(fid)
        refs[fid]={"file":manifest[fid]["source"],"sha256":manifest[fid]["sha256"]}
        for idx,raw in enumerate(lines):
            if re.match(r"^(?:شاخه|پایان|خروجی|سناریو)\s*[(«]?([ABC])(?=\W|$)",tidy(raw)) and len(raw)<220:
                case["endingReferences"].append({"source":f"{fid}:{idx+1}","title":tidy(raw)})
        # First complete sequence retained for CP07/08; the second sequences
        # are separate drafts of the same five visits and must not be interleaved.
        duplicate_at={"F248":1113,"F253":1122}.get(fid)
        if duplicate_at:
            case["reviewFragments"].append({"source":f"{fid}:{duplicate_at}-{len(lines)}","reason":"alternateSequence"})
            lines=lines[:duplicate_at-1]
        if fid=="F245":
            # Nine full numbered decisions and a contextless first option set
            # follow the end of visit 11. There is no header identifying a visit.
            fragment={"source":"F245:940-1164","reason":"missingSessionHeader","turns":[]}
            markers=[i for i,raw in enumerate(lines[:1164]) if i>=939 and TURN.match(unnumber(raw))]
            for k,start in enumerate(markers):
                stop=markers[k+1] if k+1<len(markers) else 1164
                turn=parse_turn(lines,fid,start,stop,f"CP-17-fragment-{k+2:02}")
                if turn:fragment["turns"].append(turn)
            case["reviewFragments"].append(fragment)
            lines=lines[:937]
        events=scan_markers(lines)
        sn=None;session_title="";stopped=False
        for pos,(i,kind,match) in enumerate(events):
            if kind=="stop":
                stopped=True;continue
            if kind=="session":
                sn=number(match[1]);session_title=unnumber(lines[i]);stopped=False;continue
            if stopped:continue
            end=events[pos+1][0] if pos+1<len(events) else len(lines)
            header=unnumber(lines[i]); code=number(match[2])
            if match[1]:sn=number(match[1])
            embedded=SESSION.search(header[match.end():])
            # Session numbers in prose ("preparing for session 3") describe future events.
            if embedded and sn is None and re.match(r"^\s*(?:از \d+\s*)?(?:از\s+|\(\s*)?جلسه",header[match.end():]):
                sn=number(embedded[1])
            compound=re.match(r"^\s*[.٫-]\s*(\d+)(?=$|\D)",header[match.end():])
            if compound and code<=expected and not match[1]:
                sn=code;code=int(compound[1])
            if sn is None or sn<1 or sn>expected:
                case["gaps"].append({"source":f"{fid}:{i+1}-{end}","reason":"unmappedSession"})
                continue
            # Only non-adult scripts promise exactly ten turns per visit. Global
            # numbers in those documents are normalised without closing genuine holes.
            if track!="adult" and code>10:
                code=(code-1)%10+1
            turn_id=f"{case_id}-S{sn:02}-T{code:02}"
            turn=parse_turn(lines,fid,i,end,turn_id)
            if not turn:
                reason=gap_type(lines[i:end])
                if reason in ("conditionalScene","scriptedScene"):
                    scenes[sn].append(source_scene(lines,i,end,fid))
                if fid=="F215" and sn==3 and code==2:
                    item=homework_review(lines,i,end,fid)
                    if item:homework[sn]=item
                case["gaps"].append({"source":f"{fid}:{i+1}-{end}","session":sn,
                                     "turn":code,"reason":reason})
                continue
            candidates[(sn,code)].append(turn)
            if sn not in session_data or re.match(r"^جلسه",session_title):
                session_data[sn]=session_title
    case["sourceDetails"]=refs
    for sn in range(1,expected+1):
        st=session_data.get(sn) or f"جلسه {sn}"
        session={"id":f"{case_id}-S{sn:02}","number":sn,"title":st,"turns":[],"gaps":[]}
        if sn in scenes:session["sourceScenes"]=scenes[sn]
        if sn in homework: session["homeworkReview"]=homework[sn]
        for key in ("فصل","هفته"):
            match=re.search(key+r"\s+("+NUM+r")(?=$|\W)",st)
            if match: session["chapter" if key=="فصل" else "week"]=number(match[1])
        for (num,code),variants in sorted(candidates.items()):
            if num!=sn:continue
            def richness(t):
                return (int(bool(t["client"])),len(t["options"]),sum(bool(o["reply"]) for o in t["options"]),bool(t["feedback"]))
            # Never stitch two drafts of a turn together. Preserve all alternate
            # source anchors even when the richer, coherent turn is chosen.
            preferred=max(variants,key=richness)
            additional=[t["source"] for t in variants if t is not preferred]
            if additional:preferred["alternateSources"]=additional
            if len(preferred["options"])!=4 or not preferred["client"]:
                session["gaps"].append({"turn":code,"reason":"partialTurn","source":preferred["source"]})
            session["turns"].append(preferred)
        if track!="adult":
            missing=sorted(set(range(1,11))-{k for n,k in candidates if n==sn})
            if missing:session["gaps"].append({"reason":"missingTurnNumbers","numbers":missing})
        if not session["turns"]:session["gaps"].append({"reason":"noExtractedSession"})
        case["sessions"].append(session)
    return case


def write_json(path,obj,check):
    data=json.dumps(obj,ensure_ascii=False,separators=(",",":"))+"\n"
    if check:
        if not path.exists() or path.read_text(encoding="utf-8")!=data:
            raise SystemExit(f"Review data differs: {path}")
        return
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(data,encoding="utf-8",newline="\n")


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--check",action="store_true",help="Compare the generated data to the committed shards.")
    args=p.parse_args()
    manifest={e["id"]:e for e in json.loads((INTAKE/"MANIFEST.json").read_text(encoding="utf-8-sig"))["entries"]}
    catalog={"schemaVersion":1,"clinicalReleaseAllowed":False,
             "tracks":[{"id":key,"title":title} for key,title in TRACKS.items()],"cases":[]}
    coverage={"source":"Gemini Word case scripts as transcribed in gemini-intake-2026-11-23",
              "clinicalReleaseAllowed":False,"tracks":{},"cases":{}}
    for track,packages in [("adult",ADULT),("couples",COUPLES),("child",CHILD)]:
        assert len(packages)==len(PLANNED[track])==len(CHAPTERS[track])==len(TITLES[track])
        for ordinal,parts in enumerate(packages,1):
            case=extract_case(track,ordinal,parts,manifest)
            turns=[t for s in case["sessions"] for t in s["turns"]]
            options=[o for t in turns for o in t["options"]]
            assert len(turns)==len({t["id"] for t in turns})
            assert all(t["source"] and len(t["options"])==len({o["id"] for o in t["options"]})>=2 for t in turns)
            assert turns and all(o["id"] in "ABCD" and o["text"].strip() for o in options)
            assert not any(re.match(r"^(?:گزینه|پاسخ|Option)\s+[A-D]\s*[(.:]",o["text"]) for o in options)
            if case["id"]=="AD-01":
                branches=case["sessions"][2]["homeworkReview"]["branches"]
                assert set(branches)==set(HOMEWORK_STATES)
                assert all(term in branches["not_done"]["client"] for term in ("فنجان","مدیرم"))
                assert all(o["reply"] for o in case["sessions"][0]["turns"][0]["options"])
            if case["id"]=="AD-02":
                arash_opening=case["sessions"][0]["turns"][0]["options"]
                assert all(o["reply"] for o in arash_opening)
                state_table_turn=next(t for t in turns if t["source"].startswith("F156:6-"))
                assert all(o["reply"] for o in state_table_turn["options"])
            if case["id"]=="AD-21":
                ambiguous=next(t for t in turns if t["source"].startswith("F064:308-"))
                assert ambiguous["unassignedSourceReactions"]
                assert ambiguous["unassignedSourceReactions"][0] not in [o["reply"] for o in ambiguous["options"]]
            if case["id"]=="CH-09":
                reviewed=next(o for o in turns[0]["options"] if o["id"]=="B")
                assert "تحلیل" in reviewed["feedback"] and not reviewed["reply"]
            if case["id"]=="CP-17":
                assert not any(s["turns"] for s in case["sessions"][11:])
            if case["id"]=="CH-28":
                assert [len(s["turns"]) for s in case["sessions"][:6]]==[2,1,1,1,1,1]
            path=f"{track}/{case['id']}.json"
            write_json(OUT/path,case,args.check)
            catalog["cases"].append({**{key:case[key] for key in ["id","trackId","title","chapter","plannedSessions"]},
                                     "path":path,"sessionCount":len(case["sessions"]),"turnCount":len(turns),
                                     "sessionsWithChoices":sum(bool(s["turns"]) for s in case["sessions"]),
                                     "gapCount":len(case["gaps"])+sum(len(s["gaps"]) for s in case["sessions"])})
            summary={"cases":1,"plannedSessions":len(case["sessions"]),
                     "sessionsWithChoices":sum(bool(s["turns"]) for s in case["sessions"]),
                     "choiceTurns":len(turns),"choices":len(options),
                     "choicesWithSourceReaction":sum(bool(o["reply"]) for o in options),
                     "choicesWithExplicitQuality":sum("quality" in o for o in options),
                     "turnsWithSourceSupervision":sum(bool(t["feedback"] or any(o["feedback"] for o in t["options"])) for t in turns),
                     "turnsWithFourChoicesAndFourReactions":sum(len(t["options"])==4 and all(o["reply"] for o in t["options"]) for t in turns),
                     "turnsWithClientOpening":sum(bool(t["client"]) for t in turns),
                     "separateSourceScenes":sum(len(s.get("sourceScenes",[])) for s in case["sessions"]),
                     "unassignedSourceReactions":sum(len(t.get("unassignedSourceReactions",[])) for t in turns),
                     "unplacedSourceChoiceTurns":sum(len(r.get("turns",[])) for r in case["reviewFragments"])}
            coverage["cases"][case["id"]]=summary
            coverage["tracks"].setdefault(track,Counter()).update(summary)
    write_json(OUT/"index.json",catalog,args.check)
    write_json(OUT/"coverage.json",coverage,args.check)
    print(json.dumps(coverage["tracks"]))


if __name__=="__main__":
    main()
