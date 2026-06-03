# Notification System Design

### 1. REST API Design

**Core Actions:**
- Get all notifications for a student
- Get unread notifications
- Mark notification as read
- Mark all as read
- Get top N priority notifications
- Filter by type

**Endpoints:**

`GET /api/notifications`
- Fetch all notifications
- Headers: Auth Bearer token
- Query Params: limit, page, notification_type, isRead
- Response:
```json
{
  "success": true,
  "notifications": [
    {
      "id": "uuid",
      "type": "Placement",
      "message": "CSX Corporation hiring",
      "timestamp": "2026-04-22T17:51:18Z",
      "isRead": false
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 10
}
```

`GET /api/notifications/priority`
- Top N most important unread notifications
- Query Params: limit (defualt 10)

`PATCH /api/notifications/:id/read`
- Mark one as read

`PATCH /api/notifications/read-all`
- Mark all as read

**Real-time push:**
I'm going with Server-Sent Events (SSE). It's lightweight and one-way (server to client) so we dont need a full websocket handshake just for sending pushes.

---

### 2. Database Design

Im choosing PostgreSQL here. 
Notifications have a pretty fixed structure so SQL works fine. We need to do complex queries and joins later, and at 50k students / 5M notifications, Postgres handles this easily if we index it right.

**Schema idea:**
```sql
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TYPE notification_type AS ENUM ('Event', 'Result', 'Placement');

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id VARCHAR(50) NOT NULL REFERENCES students(student_id),
  type notification_type NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_student_id ON notifications(student_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_student_read ON notifications(student_id, is_read);
```

As data grows, table scans will kill the db. We'll need a composite index on `(student_id, is_read, created_at)`. Also probably partition by month for old notifications.

---

### 3. Query Optimization

**The slow query:**
```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

Why its slow:
1. `SELECT *` wastes mem
2. No index on `(studentID, isRead)` means full table scan
3. ORDER BY without an index forces an in-memory sort 

**Fixed version:**
```sql
SELECT id, type, message, created_at
FROM notifications
WHERE student_id = '1042' AND is_read = FALSE
ORDER BY created_at DESC
LIMIT 20;
```
And add a composite index:
```sql
CREATE INDEX idx_student_unread_date
ON notifications(student_id, is_read, created_at DESC);
```

We shouldn't just index every column because it slows down inserts/updates and takes up space. Since we do a lot of bulk inserts, we only want indexes we actually query against.

---

### 4. Performance / Caching

If the DB is hit on every page load, it will crash.

**Solutions:**
1. Redis Cache: Cache notifications per student with a 60s TTL. Fast, but data might be 60s stale (fine for this usecase).
2. Pagination: Always use LIMIT/OFFSET so we dont pull 50k records at once.
3. Read Replicas: Route SELECT queries to a replica, INSERT/UPDATE to primary.
4. SSE: Keeps connection open so client doesn't have to keep polling.

We should proably use Redis cache + Pagination + SSE.

---

### 5. Bulk Notifications

**The old way:**
```
function notify_all(student_ids, message):
  for student_id in student_ids:
    send_email(student_id, message)
    save_to_db(student_id, message) 
    push_to_app(student_id, message) 
```
This is bad because:
- It's sequential (takes hours for 50k users)
- If `send_email` fails at user 200, the loop crashes and the rest get nothing.
- No retries for failed emails.
- Blocks the server.

We should separate DB saving and emailing. DB save is internal and should always succeed first. Email is external and can fail.

**New way with Message Queue (Redis/BullMQ):**
```
function notify_all(student_ids, message):
  // 1. Bulk insert to DB so data is safe
  bulk_save_to_db(student_ids, message)

  // 2. Push jobs to queue 
  for student_id in student_ids:
    queue.push({ student_id, message, type: "email" })
    queue.push({ student_id, message, type: "push" })

// Worker running separetly
function worker():
  job = queue.pop()
  try:
    if job.type == "email":
      send_email(job.student_id, job.message)
    if job.type == "push":
      push_to_app(job.student_id, job.message)
    mark_job_done(job)
  catch error:
    if job.retries < 3:
      queue.push_with_delay(job, delay=5min)
    else:
      log_failed(job) 
```

Now if an email fails, the DB is already saved so no data is lost. The failed job just goes back to the queue and gets retried. Everything else processes in parallel.
