# Spec Delta

## ADDED Requirements

### Requirement: Plans are sold only when the admin's sale mode allows it
The server and app SHALL treat plans as on sale only when the sale mode is "open", or "scheduled" and the opening day has come (00:00 Vietnam time); otherwise every learner and guest SHALL get the full HSK 3+ content, no buy entry point SHALL be shown and no order SHALL be created.

#### Scenario: Before the opening day
- **WHEN** a guest opens an HSK 3 grammar pack before sales open
- **THEN** the full pack is served and the checkout page shows Chapy's free-for-now message

#### Scenario: Admin opens sales now
- **WHEN** the admin sets the sale mode to "open"
- **THEN** guests get the HSK 3+ preview again and the plans can be bought

### Requirement: Moving up needs progress on the previous level
HSK 1–3 SHALL always be open; HSK 4 and above SHALL need the configured percentage (default 70) of the previous level's words, sentences and grammar learned.

#### Scenario: Learner picks HSK 4 with 40% of HSK 3
- **WHEN** the learner presses the HSK 4 chip
- **THEN** the level does not change and Chapy shows how much of HSK 3 is done

### Requirement: Gifts to Chapy take any amount
A gift SHALL get its own transfer code and a QR code without an amount; any amount received for that code SHALL mark it received, and the page SHALL then show Chapy bowing with thanks.

#### Scenario: A guest sends 12,345 ₫
- **WHEN** the bank webhook reports 12,345 ₫ with the gift code
- **THEN** the gift shows as received with that amount and the admin sees it in "Đánh giá & quà"

### Requirement: Finishing a part asks for a rating without trapping the learner
After finishing a part the app SHALL ask for a 5-star rating; closing SHALL first offer "Đánh giá tiếp" or "Để sau nha"; a sent rating SHALL silence the prompt for 30 days and "later" for 1 day.

#### Scenario: Learner closes the rating dialog
- **WHEN** the learner presses ✕
- **THEN** a small message offers to keep rating or rate later, and "later" returns to learning

### Requirement: Learning needs a signed-in learner
The learning pages SHALL show content only to a signed-in learner; a guest SHALL see Chapy's invitation to sign in with Google and come back to the same page, and the server SHALL serve full HSK 3+ packs only to signed-in learners.

#### Scenario: Guest opens the vocabulary corner
- **WHEN** a guest opens /hoc/tu-vung
- **THEN** Chapy's sign-in invitation is shown instead of the word list

### Requirement: The footer gift card shows a reusable QR code
While plans are not sold, the footer SHALL show a gift card with a QR code and no amount; the same pending gift code SHALL be reused on later visits, and the card SHALL show Chapy bowing once the gift is received.

#### Scenario: Reloading the page
- **WHEN** a visitor reloads a page while the earlier gift is still pending
- **THEN** the same gift code and QR code are shown and no new gift is created
