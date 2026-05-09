# AI HEALTH ASSISTANT — FRONTEND API CONTRACT

## Base URL

```ts
const API_BASE = "http://192.168.100.29:8000/api/v1";
```

---

## AUTH MODULE

### 1. Register User
**Endpoint**
```http
POST /auth/register
```

**Auth Required:** No

**Request Body**
```json
{
  "username": "uzair",
  "email": "uzair@gmail.com",
  "password": "12345678",
  "language_pref": "English"
}
```

**Success Response**
```json
{
  "message": "User registered successfully",
  "user": {
    "user_id": 1,
    "username": "uzair",
    "email": "uzair@gmail.com",
    "language_pref": "English",
    "is_admin": false,
    "is_super_admin": false
  }
}
```

---

### 2. Login User
**Endpoint**
```http
POST /auth/login
```

**Auth Required:** No

**Request Body**
```json
{
  "username": "uzair",
  "password": "12345678"
}
```

**Success Response**
```json
{
  "access_token": "JWT_TOKEN",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "user_id": 1,
    "username": "uzair",
    "email": "uzair@gmail.com",
    "language_pref": "English",
    "is_admin": false,
    "is_super_admin": false
  }
}
```

**Frontend Note:** Save token in Zustand authStore + localStorage.

---

## AI PREDICTION MODULE

### 3. Predict Symptoms (Guest + Logged User)
**Endpoint**
```http
POST /predict/text
```

**Auth Required:** Optional

**Headers**
```http
Authorization: Bearer <token_if_logged_in>
```

**Request Body**
```json
{
  "raw_text": "I have fever, itching and red rash on skin",
  "age": 24,
  "sex": "Male",
  "severity": "moderate",
  "pregnancy": false,
  "chronic_disease": false
}
```

**Success Response**
```json
{
  "log_id": 12,
  "language": "English",
  "top_conditions": [
    {
      "name": "Chicken Pox",
      "name_en": "Chicken pox",
      "confidence": 0.66,
      "specialist_type": "Dermatologist",
      "triage_category": "see_gp",
      "care_tips": {
        "en": "Drink fluids and avoid scratching.",
        "ur": "زیادہ پانی پئیں اور خارش نہ کریں۔"
      },
      "red_flags": ["high fever", "breathing issue"]
    }
  ],
  "triage_level": "see_gp",
  "recommended_specialist": "Dermatologist",
  "care_tips": {
    "en": "Drink fluids and avoid scratching.",
    "ur": "زیادہ پانی پئیں اور خارش نہ کریں۔"
  },
  "red_flags": ["high fever"],
  "extracted_symptoms": ["fever", "itching", "rash"],
  "explanation": {
    "rationale": "Based on the symptoms...",
    "key_symptoms": ["fever", "itching"],
    "feature_importance": [
      {"feature": "rash", "importance": 1.0},
      {"feature": "fever", "importance": 0.54}
    ],
    "confidence_breakdown": "Chicken pox received highest confidence..."
  },
  "disclaimer": "This assistant provides preliminary guidance only."
}
```

---

## HISTORY MODULE

### 4. Get Consultation History
**Endpoint**
```http
GET /history?limit=15&offset=0
```

**Auth Required:** Yes

---

### 5. Delete Consultation
**Endpoint**
```http
DELETE /history/{log_id}
```

**Auth Required:** Yes

---

### 6. Export PDF Report
**Endpoint**
```http
POST /history/export
```

**Auth Required:** Yes

**Request Body**
```json
{
  "last_n": 5
}
```

OR

```json
{
  "log_ids": [12,13]
}
```

**Response:** PDF Blob Stream

---

## FEEDBACK MODULE

### 7. Submit Feedback
**Endpoint**
```http
POST /feedback
```

**Auth Required:** Yes

**Request Body**
```json
{
  "log_id": 12,
  "helpfulness_rating": 5,
  "feedback_text": "Prediction was accurate"
}
```

---

## ADMIN MODULE

### 8. Admin Dashboard
**Endpoint**
```http
GET /admin/dashboard
```

**Auth Required:** Admin JWT

---

### 9. Consultation Monitor
**Endpoint**
```http
GET /admin/consultations?limit=20&offset=0
```

**Auth Required:** Admin JWT

---

### 10. Feedback Monitor
**Endpoint**
```http
GET /feedback/monitor
```

**Auth Required:** Admin JWT

---

### 11. Knowledge Base Viewer
**Endpoint**
```http
GET /admin/knowledge-base
```

**Auth Required:** Admin JWT

---

### 12. Create Admin
**Endpoint**
```http
POST /admin/users/create-admin
```

**Auth Required:** Super Admin JWT

---

### 13. Promote User
**Endpoint**
```http
POST /admin/users/{user_id}/promote
```

**Auth Required:** Super Admin JWT

---

### 14. Demote User
**Endpoint**
```http
POST /admin/users/{user_id}/demote
```

**Auth Required:** Super Admin JWT

---

## GLOBAL FRONTEND INTEGRATION RULES

### JWT Header Format
```ts
Authorization: Bearer TOKEN
```

### API Layer Rule
- No direct fetch inside components
- Use centralized `services/apiClient.ts`
- Use React Query for caching
- Use Axios interceptors for JWT injection
- Handle 401 globally

### Guest Mode Rule
Guest can:
- predict symptoms
- view AI result

Guest cannot:
- save history
- export PDF
- submit feedback

### Admin Route Rule
Frontend must redirect:
- `is_admin === true` -> `/admin`
- normal users -> `/app/chat`

---

## RECOMMENDED FILE LOCATION IN FRONTEND

Create this exact file:

```text
frontend/docs/API_CONTRACT.md
```

Every frontend AI agent / developer must read this before integration.
