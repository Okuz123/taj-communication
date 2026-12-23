# TAJ COMMUNICATION — Admin feature roadmap

This is a planning list, not a claim that every item is already implemented. The current local demo includes order review/status, product catalogue editing, customer directory/export, design studio, popup editor/preview, local visitor counters, reports, privacy controls, backup/import/export, and a consent-based WhatsApp draft list.

## 55 candidate admin features for phased implementation

### Orders and service desk
1. Shared cloud order inbox
2. Automatic order reference search
3. Order assignment to staff
4. Internal order notes
5. Order status history
6. Recharge completion confirmation
7. SIM application checklist
8. Phone delivery tracking
9. EMI application document checklist
10. Duplicate request detection
11. Customer callback reminders
12. Printable order slips

### Customers and communication
13. Shared customer CRM
14. Customer tags and segments
15. Consent history and timestamp
16. Opt-out / unsubscribe management
17. WhatsApp Business API templates
18. Approved campaign scheduling
19. Delivery and read-status reporting (provider dependent)
20. Customer support ticket inbox
21. Customer satisfaction feedback
22. Customer contact correction workflow

### Catalogue and inventory
23. Stock quantity management
24. Low-stock alerts
25. Supplier directory
26. Purchase orders
27. Product barcode / SKU support
28. Product variant management
29. Product photo library
30. Price history
31. Bulk catalogue import
32. Bulk catalogue export
33. Product publish/unpublish scheduling

### Promotions and website content
34. Cloud-synchronised popup manager
35. Popup start/end scheduling
36. Popup audience targeting
37. Popup impression/click analytics
38. Offer banner manager
39. Coupon code management
40. Landing-page content editor
41. Homepage section ordering
42. FAQ editor
43. Testimonials moderation

### Staff, security and operations
44. Secure hosted admin login
45. Staff roles and permissions
46. Two-factor authentication
47. Admin activity audit log
48. Session/device management
49. Secure staff invitation workflow
50. Daily encrypted cloud backup
51. Restore-point management
52. Database health monitor
53. Failed request/error dashboard
54. Privacy export and deletion workflow
55. Multi-branch support

## Required before the cloud features can work

- A hosted backend/database (for example, Supabase) configured for this project
- Proper row-level security and server-side authorization
- A real domain and HTTPS hosting
- Secure authentication; never place a service-role key in browser JavaScript
- For WhatsApp automation: WhatsApp Business Platform/provider setup, approved templates where required, opt-in records, opt-out handling, rate limits, and compliant campaign practices

The existing localStorage demo cannot share orders, customer records, popup settings, or design settings between different phones. Those features need the hosted backend above.
