# Sicherheit

Du hast eine Lücke gefunden, zum Beispiel beim Anmelden? Danke.

Bitte schreib sie **nicht** öffentlich in ein Issue. Öffne ein Issue mit dem Titel „Sicherheit: bitte melden“ ohne Einzelheiten, dann melde ich mich bei dir.

## Was schon eingebaut ist

- Passwörter liegen nur als Prüfwert vor (scrypt, eigenes Salz je Konto). Die Mailadresse wird gar nicht gespeichert, nur ein Prüfwert.
- Zu viele Versuche werden gebremst, je Konto und je Anschluss.
- Der Ersatzcode gilt nur einmal. Nach einem neuen Passwort sind alle Geräte abgemeldet.
- Die Anmeldung steckt in einem Cookie, den Skripte nicht lesen können.

## Was es noch nicht gibt

- Die Mailadresse wird nicht bestätigt, es werden keine Mails verschickt.
- Der Spielstand kommt aus dem Browser. Wer schummeln will, kann das. Es ist ein Spiel.
