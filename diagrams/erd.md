# ENTITY RELATIONSHIP DIAGRAM (ERD) KONSEPTUAL — IHSANKU
**File:** `diagrams/erd.md`

## 1. Diagram ERD Konseptual Basis Data IHSANKU

```mermaid
erDiagram
    USERS {
        string id PK
        string name
        string role "ustadz | musyrif | wali | pimpinan | santri"
        string identifier "NIP / NIS / ID Wali"
        string email
        string phone
        string unit
    }

    STUDENTS {
        string id PK
        string nis UK
        string name
        string className
        string dormitory
        string roomNumber
        string waliId FK
        string musyrifId FK
        int targetJuz
        float completedJuz
        string lastTahfidz
        int attendanceRate
        float averageGrade
        int disciplineScore
        string healthStatus
        string boardingStatus
        int cashlessBalance
        int dailyLimit
        int mutabaahRate
    }

    ATTENDANCES {
        string id PK
        string studentId FK
        string ustadzId FK
        string date
        string sessionName
        string category "Formal | Diniyah | Halaqah"
        string status "Hadir | Izin | Sakit | Alfa"
        string notes
        string syncStatus
    }

    GRADES {
        string id PK
        string studentId FK
        string ustadzId FK
        string semester
        string curriculum "Formal | Diniyah"
        string subjectCode
        string subjectName
        int sksOrJp
        int score
        string gradeLetter "A | B+ | B | C"
        string notes
        string syncStatus
    }

    TAHFIDZ_RECORDS {
        string id PK
        string studentId FK
        string ustadzId FK
        string date
        string type "Ziyadah | Murajaah"
        int juz
        string surah
        int ayahStart
        int ayahEnd
        string predicate "Mumtaz | Jayyid Jiddan | Jayyid | Maqbul"
        string notes
        string syncStatus
    }

    VIOLATIONS {
        string id PK
        string studentId FK
        string musyrifId FK
        string date
        string title
        string category "Ringan | Sedang | Berat"
        int points
        string actionTaken
        string status
        string syncStatus
    }

    PERMISSIONS {
        string id PK
        string studentId FK
        string musyrifId FK
        string type "Pulang | Sakit | Keluarga | Kegiatan"
        string reason
        string startDate
        string endDate
        string pickupPerson
        string locationCheckpoint
        string status "Menunggu | Disetujui | Ditolak | Sudah Kembali"
        string syncStatus
    }

    HEALTH_RECORDS {
        string id PK
        string studentId FK
        string date
        string complaint
        string diagnosis
        string temperature
        string treatment
        string restStatus "Rawat UKS | Istirahat Asrama | Pulih"
        string handledBy
    }

    PAYMENTS {
        string id PK
        string studentId FK
        string title
        string semester
        string category "SPP | Asrama | Her-Registrasi | Donasi"
        int amount
        int paidAmount
        string dueDate
        string status "Lunas | Belum Lunas"
        string paymentMethod
        string paidAt
        string referenceCode
    }

    NOTIFICATIONS {
        string id PK
        string targetRole
        string title
        string message
        string category
        string createdAt
        boolean isRead
    }

    LIBRARY_LOANS {
        string id PK
        string studentId FK
        string bookCode
        string bookTitle
        string author
        string borrowDate
        string dueDate
        string status "Dipinjam | Dikembalikan"
    }

    CASHLESS_TX {
        string id PK
        string studentId FK
        string date
        string merchant
        string type "Debit | Kredit"
        int amount
        int balanceAfter
    }

    SYNC_QUEUE {
        string id PK
        string module
        string actionLabel
        string payloadSummary
        string createdAt
        string status "pending | synced | failed | conflict"
    }

    USERS ||--o{ STUDENTS : "membina / wali dari"
    STUDENTS ||--o{ ATTENDANCES : "memiliki log presensi"
    STUDENTS ||--o{ GRADES : "memiliki nilai akademik"
    STUDENTS ||--o{ TAHFIDZ_RECORDS : "menyetorkan tahfidz"
    STUDENTS ||--o{ VIOLATIONS : "memiliki catatan disiplin"
    STUDENTS ||--o{ PERMISSIONS : "mengajukan izin keluar"
    STUDENTS ||--o{ HEALTH_RECORDS : "memiliki rekam medis UKS"
    STUDENTS ||--o{ PAYMENTS : "memiliki tagihan & pembayaran"
    STUDENTS ||--o{ LIBRARY_LOANS : "meminjam koleksi buku"
    STUDENTS ||--o{ CASHLESS_TX : "bertransaksi cashless"
```
