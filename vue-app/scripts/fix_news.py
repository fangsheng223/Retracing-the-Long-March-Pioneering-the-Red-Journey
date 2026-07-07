import json, re, os

# Read news.json (broken JSON with curly quotes and unescaped inner double quotes)
with open('public/data/news.json', encoding='utf-8') as f:
    content = f.read()

# Fix known encoding issues
lq = chr(0x201c)  # "
rq = chr(0x201d)  # "
ls = chr(0x2018)  # '
rs = chr(0x2019)  # '

# Count issues
print('Left quotes:', content.count(lq))
print('Right quotes:', content.count(rq))

# Replace Chinese curly quotes with standard ASCII double quotes
content = content.replace(lq, '"').replace(rq, '"').replace(ls, "'").replace(rs, "'")

# Now find and fix unescaped double quotes inside string values
# Strategy: parse char by char, escape " when inside a string
fixed = []
i = 0
in_str = False
str_char = None
while i < len(content):
    c = content[i]
    if not in_str:
        if c == '"':
            in_str = True
            str_char = '"'
            fixed.append(c)
        else:
            fixed.append(c)
    else:
        if c == '\\':
            # Escape sequence - keep as-is with next char
            fixed.append(c)
            if i + 1 < len(content):
                fixed.append(content[i+1])
                i += 1
        elif c == str_char:
            in_str = False
            str_char = None
            fixed.append(c)
        elif c == '"' and str_char == '"':
            # Unescaped double quote inside double-quoted string - escape it
            fixed.append('\\"')
        else:
            fixed.append(c)
    i += 1

fixed_str = ''.join(fixed)

# Validate JSON
try:
    pub = json.loads(fixed_str)
    print('Parsed OK, articles:', len(pub))
    # Add content field if missing
    for a in pub:
        if 'content' not in a:
            a['content'] = ''
    with open('public/data/news.json', 'w', encoding='utf-8') as f:
        json.dump(pub, f, ensure_ascii=False, indent=2)
    print('Written successfully')
except json.JSONDecodeError as e:
    print('Still broken:', e)
    # Save the fixed content for manual review
    with open('public/data/news_fixed_tmp.json', 'w', encoding='utf-8') as f:
        f.write(fixed_str)
    print('Saved to news_fixed_tmp.json for review')
