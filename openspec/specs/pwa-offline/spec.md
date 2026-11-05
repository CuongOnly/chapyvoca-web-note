# pwa-offline Specification

## Purpose
Offline-first classroom: after one online visit the app and its games open without network; new builds wait for the teacher to update.

## Requirements


### Requirement: The classroom works offline after one visit
After the app has been opened once online, reloading /lop-hoc with no network SHALL show the classroom and games SHALL still load.

#### Scenario: Wi-Fi drops before the lesson
- **WHEN** the service worker is ready and the network goes offline
- **THEN** reloading /lop-hoc SHALL show the classroom and picking the wheel SHALL mount it

### Requirement: Updates never interrupt a lesson
A new build SHALL NOT reload the page by itself; the teacher SHALL see an update button and choose when to apply it.

#### Scenario: New version deployed during class
- **WHEN** a new service worker is waiting
- **THEN** the page SHALL keep running and show an update control
