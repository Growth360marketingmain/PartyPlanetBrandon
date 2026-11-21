# Sunday deliveries end by 4 PM

## What changes
On Sundays, no delivery window will run past 4 PM (closing time).

Sunday delivery windows at checkout:
- 9:00 AM - 11:00 AM (unchanged)
- 11:00 AM - 1:00 PM (unchanged)
- 1:00 PM - 3:00 PM (unchanged)
- 3:00 PM - 4:00 PM (shortened from 3-5 PM)
- 5:00 PM - 7:00 PM is removed on Sundays

Monday through Saturday windows stay exactly as they are.

## Where it applies
- Checkout: Sunday dates show only the windows above, with the last one labeled 3:00 PM - 4:00 PM.
- Booking check on our side: a Sunday booking for 5-7 PM is refused, and a 3 PM Sunday booking is saved as ending at 4 PM, so the confirmation, email and order notes say 3:00 PM - 4:00 PM.
- Pickup rules are not changed.

## Technical details
- Add a shared Sunday rule (weekday from the YYYY-MM-DD date, store timezone) in `supabase/functions/_shared/deliveryWindows.ts`; use it in `delivery-slots` (filter/relabel) and `delivery-reserve` (reject 17:00, set end 16:00 + label).
- `src/pages/Checkout.tsx`: derive windows per selected date with the same rule (filter + relabel; reset a selected 17:00 window when switching to Sunday).
- Add a small test: Sunday latest window ends 16:00 and 17:00 is absent; Saturday unchanged.
- Deploy both functions and verify a Sunday date in checkout.
