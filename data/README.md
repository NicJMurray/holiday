# Fare database snapshot

`fares.sqlite3` is a point-in-time SQLite backup of the local fare collector database. It contains the collected fares, price history, and request logs; it does not contain the collector's API token. The database is not automatically synchronized with the collector or the deployed website.

The source is cached Aviasales data, not live-verified fares. Check the itinerary and price with the booking provider. Return airports may be unknown. Fares can be stale or incomplete, and observed collection time is not necessarily the original price discovery time.

Refresh this file with SQLite's backup API, which captures a consistent snapshot including any changes in the write-ahead log. Do not copy a live SQLite file alone while it is being written. Avoid committing API tokens or personal training data.
