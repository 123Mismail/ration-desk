# Spec: Families

- Feature: 01 Families
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Volunteers at the welfare desk need to register families and immediately know if they are eligible for free ration. The system must prevent the same family from being registered twice and must decide eligibility automatically based on income per person, so no manual calculation is needed and no family is missed or double-counted.

## 2. User stories
- As a volunteer, I want to register a family with their details, so that the system can decide if they are eligible for ration.
- As a volunteer, I want to see the eligibility status right after registering, so that I can tell the family immediately.
- As a volunteer, I want to see a list of all registered families with masked CNICs, so that I can look up a family quickly.
- As a supervisor, I want families with income between Rs 8,000 and Rs 12,000 per person flagged as "review", so that I can check their case before they receive ration.

## 3. Rules
- R1: Every family must have the name of the head of the family. It cannot be empty.
- R2: CNIC must follow the format 42101-1234567-1 (5 digits, dash, 7 digits, dash, 1 digit). No spaces allowed.
- R3: Phone must be exactly 11 digits and must start with 03.
- R4: Area must be one of the five allowed areas: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number between 1 and 20 (both inclusive).
- R6: Monthly income must be a whole number of rupees (0 or more). Decimal income is not allowed.
- R7: The same CNIC cannot be registered twice. A second attempt with the same CNIC is refused.
- R8: Eligibility is decided by income per person (income divided by members, rounded down):
  - Rs 0 to Rs 8,000 per person (inclusive): eligible
  - More than Rs 8,000 and up to Rs 12,000 per person (inclusive): review
  - More than Rs 12,000 per person: not_eligible
- R9: The full CNIC is never shown on the screen. It is always displayed as 42101-*******-1.
- R10: If any field is invalid, nothing is saved and a clear error message is shown.

## 4. Acceptance criteria

### R1 — Name
- R1-a: Given a registration with an empty name, when it is submitted, then it is refused with an error and nothing is saved.
- R1-b: Given a registration with name "   " (only spaces), when it is submitted, then it is refused with an error and nothing is saved.
- R1-c: Given a registration with name "Ahmed Khan", when submitted with all other fields valid, then it is accepted.

### R2 — CNIC format
- R2-a: Given CNIC "42101-1234567-1", when registered, then it is accepted (correct format).
- R2-b: Given CNIC "4210112345671" (no dashes), when registered, then it is refused with an error and nothing is saved.
- R2-c: Given CNIC "42101-123456-12" (wrong segment lengths), when registered, then it is refused with an error and nothing is saved.
- R2-d: Given CNIC "42101-1234567 1" (space instead of last dash), when registered, then it is refused with an error and nothing is saved.

### R3 — Phone
- R3-a: Given phone "03001234567" (11 digits, starts with 03), when registered, then it is accepted.
- R3-b: Given phone "0300123456" (10 digits), when registered, then it is refused with an error and nothing is saved.
- R3-c: Given phone "04001234567" (does not start with 03), when registered, then it is refused with an error and nothing is saved.
- R3-d: Given phone "030012345678" (12 digits), when registered, then it is refused with an error and nothing is saved.

### R4 — Area
- R4-a: Given area "Orangi", when registered, then it is accepted.
- R4-b: Given area "Naya Nazimabad", when registered, then it is accepted.
- R4-c: Given area "Korangi", when registered, then it is accepted.
- R4-d: Given area "Lyari", when registered, then it is accepted.
- R4-e: Given area "Malir", when registered, then it is accepted.
- R4-f: Given area "Defence", when registered, then it is refused with an error and nothing is saved.

### R5 — Members (limits)
- R5-a: Given members = 1 (minimum), when registered, then it is accepted.
- R5-b: Given members = 20 (maximum), when registered, then it is accepted.
- R5-c: Given members = 0 (below minimum), when registered, then it is refused with an error and nothing is saved.
- R5-d: Given members = 21 (above maximum), when registered, then it is refused with an error and nothing is saved.
- R5-e: Given members = 2.5 (not a whole number), when registered, then it is refused with an error and nothing is saved.

### R6 — Income
- R6-a: Given income = 0, when registered with 1 member, then it is accepted and status is "eligible".
- R6-b: Given income = 20000 (whole number), when registered, then it is accepted.
- R6-c: Given income = 20000.50 (decimal), when registered, then it is refused with an error and nothing is saved.
- R6-d: Given income = -1000 (negative), when registered, then it is refused with an error and nothing is saved.

### R7 — Duplicate CNIC
- R7-a: Given CNIC "42101-1234567-1" is already registered, when the same CNIC is submitted again, then it is refused with an error and the original record is unchanged.

### R8 — Eligibility (limits)
- R8-a: Given a family of 4 with income 32,000 (8,000 per person exactly), when registered, then status is "eligible" and getFamily returns the saved record.
- R8-b: Given a family of 4 with income 31,996 (7,999 per person), when registered, then status is "eligible".
- R8-c: Given a family of 4 with income 32,004 (8,001 per person), when registered, then status is "review".
- R8-d: Given a family of 4 with income 40,000 (10,000 per person), when registered, then status is "review".
- R8-e: Given a family of 4 with income 48,000 (12,000 per person exactly), when registered, then status is "review".
- R8-f: Given a family of 4 with income 48,004 (12,001 per person), when registered, then status is "not_eligible".
- R8-g: Given a family of 1 with income 0, when registered, then status is "eligible".

### R9 — Masked CNIC
- R9-a: Given CNIC "42101-1234567-1", when maskCnic is called, then it returns "42101-*******-1".
- R9-b: Given CNIC "35202-9876543-2", when maskCnic is called, then it returns "35202-*******-2".

### R10 — Reject on error saves nothing
- R10-a: Given an invalid area, when registered, then nothing is saved and getFamily returns undefined for that CNIC.
- R10-b: Given a CNIC with spaces "42101 1234567 1", when registered, then nothing is saved and getFamily returns undefined.

## 5. Edge cases
- Income = 0 with members = 1: income per person is 0 → eligible.
- Members = 1 (single-person family): allowed.
- Members = 20 (maximum): allowed.
- CNIC with spaces like "42101 1234567 1": refused (R2).
- Name with only spaces: refused (R1).
- Registering the same CNIC a second time: refused, original record unchanged (R7).
- Income = 20000.50 (decimal): refused (R6).
- Income per person lands exactly on 8,000: eligible (R8-a).
- Income per person lands exactly on 12,000: review (R8-e).

## 6. Not included
- Editing or deleting a registered family.
- Approving a "review" family (supervisor workflow, future feature).
- SMS or WhatsApp notifications.
- Printing family records.
- Searching or filtering the family list.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What if income per person is not a whole number after division? | Use floor division (round down). |
| Can income be 0? | Yes. A family with zero income is eligible. |
| What if members is a decimal like 2.5? | Refuse it. Members must be a whole number. |
| What if the same CNIC is submitted a second time? | Refuse with a clear error. The first record stays unchanged. |

## 8. Change log
- v1 (2026-12-14): first version
