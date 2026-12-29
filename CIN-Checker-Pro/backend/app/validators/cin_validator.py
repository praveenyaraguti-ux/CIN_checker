import re
from app.utils.company_database import (
    COMPANY_INDEX, COMPANY_CLASSES, STATE_CODES, current_year,
)

CIN_REGEX = re.compile(r'^[A-Z][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$')
LLPIN_REGEX = re.compile(r'^[A-Z]{3}-[0-9]{4}$')
LLPIN_NO_DASH_REGEX = re.compile(r'^[A-Z]{3}[0-9]{4}$')

FIRST_INCORPORATION_YEAR = 1850


def normalize(raw):
    text = str(raw or '')
    text = re.sub(r'[\s​‌‍﻿]+', '', text)
    return text.strip('\'"`,;').upper()


def _invalid(entry, entry_type, error):
    return {'input': entry, 'valid': False, 'type': entry_type, 'error': error}


def validate_cin(raw):
    cin = normalize(raw)

    if len(cin) != 21:
        return _invalid(cin, 'CIN', f'Invalid length: expected 21 characters, got {len(cin)}')

    if not CIN_REGEX.match(cin):
        return _invalid(
            cin, 'CIN',
            'Invalid format. Expected: 1 letter + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits',
        )

    listing = cin[0]
    if listing not in ('L', 'U'):
        return _invalid(cin, 'CIN', f"Invalid listing status '{listing}'. Must be L (listed) or U (unlisted)")

    state_code = cin[6:8]
    if state_code not in STATE_CODES:
        return _invalid(cin, 'CIN', f'Unknown state code: {state_code}')

    year = int(cin[8:12])
    if year < FIRST_INCORPORATION_YEAR or year > current_year():
        return _invalid(cin, 'CIN', f'Invalid incorporation year: {cin[8:12]}')

    class_code = cin[12:15]
    if class_code not in COMPANY_CLASSES:
        return _invalid(cin, 'CIN', f'Unknown company class: {class_code}')

    return {
        'input': cin,
        'valid': True,
        'type': 'CIN',
        'state': STATE_CODES[state_code],
        'year': cin[8:12],
        'companyInfo': COMPANY_INDEX.get(cin),
        'listedStatus': 'Listed' if listing == 'L' else 'Unlisted',
        'companyClass': COMPANY_CLASSES[class_code],
        'details': {
            'listingCode': listing,
            'industryCode': cin[1:6],
            'stateCode': state_code,
            'classCode': class_code,
            'registrationNumber': cin[15:21],
        },
    }


def validate_llpin(raw):
    llpin = normalize(raw)
    if LLPIN_NO_DASH_REGEX.match(llpin):
        llpin = f'{llpin[:3]}-{llpin[3:]}'

    if not LLPIN_REGEX.match(llpin):
        return _invalid(llpin, 'LLPIN', 'Invalid LLPIN format. Expected: 3 letters, a hyphen and 4 digits (AAA-1234)')

    return {
        'input': llpin,
        'valid': True,
        'type': 'LLPIN',
        'state': None,
        'year': None,
        'companyInfo': None,
        'listedStatus': 'N/A',
        'companyClass': 'Limited Liability Partnership',
        'details': {'series': llpin[:3], 'number': llpin[4:]},
    }


def validate_entry(raw):
    entry = normalize(raw)
    if len(entry) <= 10 and ('-' in entry or LLPIN_NO_DASH_REGEX.match(entry)):
        return validate_llpin(entry)
    return validate_cin(entry)
