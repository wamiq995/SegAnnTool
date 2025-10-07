# 🧠 Segmentation Annotation Backend — Home Assignment

**Tech Stack:**  
`Node.js` + `TypeScript` + `Express` + `MongoDB (Mongoose)`

---

## 🚀 Features
- 🧩 Create and manage projects  
- 🖼️ Upload or register images (stored in `uploads/`)  
- ✍️ Save segmentation annotations (polygon format)  
- 🔍 Retrieve annotations by:
  - Unique ID  
  - Label  
  - Annotator  
  - Image  
- 📏 Compute **area** and **rank** of annotations within an image  
- 📊 Track **project progress** (annotated images / total images)

---

## ⚙️ Quick Start

1. Copy `.env.example` to `.env` and set your MongoDB URI:
   ```bash
   MONGODB_URI=<your_mongodb_atlas_uri>
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Server will be running at:  
   👉 **http://localhost:3000**

---

## 📡 API Endpoints

### 🧩 Project Endpoints

#### Create Project
`POST /api/projects`

**Request**
```bash
curl -X POST http://localhost:3000/api/projects -H "Content-Type: application/json" -d '{"name": "Demo Project", "description": "Test project"}'
```

**Response**
```json
{
  "_id": "68e44a92ac37b9eaf98e28bf",
  "name": "Demo Project",
  "description": "Test project",
  "owner": null,
  "status": "created",
  "createdAt": "2025-10-06T23:02:42.543Z",
  "updatedAt": "2025-10-06T23:02:42.543Z",
  "__v": 0
}
```

---

#### Get Project by ID
`GET /api/projects/:id`

**Request**
```bash
curl -X GET http://localhost:3000/api/projects/68e43d08ae1630bf5f0a52d5 -H "Content-Type: application/json"
```

**Response**
```json
{
  "_id": "68e43d08ae1630bf5f0a52d5",
  "name": "Demo Project",
  "description": "Test project",
  "owner": null,
  "status": "created",
  "createdAt": "2025-10-06T22:04:56.981Z",
  "updatedAt": "2025-10-06T22:04:56.981Z",
  "__v": 0
}
```

---

#### Get Project Progress
`GET /api/projects/:id/progress`

**Request**
```bash
curl http://localhost:3000/api/projects/68e44a92ac37b9eaf98e28bf/progress
```

**Response**
```json
{
  "projectId": "68e44a92ac37b9eaf98e28bf",
  "totalImages": 1,
  "annotatedCount": 1,
  "percent": 100
}
```

---

### 🖼️ Image Endpoints

#### Upload/Register Image
`POST /api/projects/:id/images`

**Request**
```bash
curl -X POST http://localhost:3000/api/projects/68e44a92ac37b9eaf98e28bf/images -H "Content-Type: application/json" -d '{
  "filename": "img1.jpg",
  "width": 800,
  "height": 600,
  "origin_url": "http://example.com/img1.jpg"
}'
```

**Response**
```json
{
  "_id": "68e44ae2ac37b9eaf98e28c1",
  "project": "68e44a92ac37b9eaf98e28bf",
  "filename": "img1.jpg",
  "origin_url": "http://example.com/img1.jpg",
  "storage_uri": null,
  "width": 800,
  "height": 600,
  "createdAt": "2025-10-06T23:04:02.140Z",
  "updatedAt": "2025-10-06T23:04:02.140Z",
  "__v": 0
}
```

---

#### List Images in a Project
`GET /api/projects/:id/images`

**Request**
```bash
curl http://localhost:3000/api/projects/68e44a92ac37b9eaf98e28bf/images
```

**Response**
```json
[
  {
    "_id": "68e44ae2ac37b9eaf98e28c1",
    "project": "68e44a92ac37b9eaf98e28bf",
    "filename": "img1.jpg",
    "origin_url": "http://example.com/img1.jpg",
    "storage_uri": null,
    "width": 800,
    "height": 600,
    "createdAt": "2025-10-06T23:04:02.140Z",
    "updatedAt": "2025-10-06T23:04:02.140Z",
    "__v": 0
  }
]
```

---

### 🧭 Annotation Endpoints

#### Create Annotation
`POST /api/annotations`

**Request**
```bash
curl -X POST http://localhost:3000/api/annotations -H "Content-Type: application/json" -d '{
  "image": "68e44ae2ac37b9eaf98e28c1",
  "project": "68e44a92ac37b9eaf98e28bf",
  "annotator": null,
  "label": "car",
  "mask": {
    "type": "polygon",
    "polygons": [
      {
        "points": [
          {"x": 0, "y": 0},
          {"x": 300, "y": 0},
          {"x": 300, "y": 300},
          {"x": 0, "y": 300}
        ]
      }
    ]
  }
}'
```

**Response**
```json
{
  "_id": "68e450dc603d05abe89d7940",
  "image": "68e44ae2ac37b9eaf98e28c1",
  "project": "68e44a92ac37b9eaf98e28bf",
  "annotator": null,
  "label": "car",
  "mask": {
    "type": "polygon",
    "polygons": [
      {
        "points": [
          {"x": 0, "y": 0},
          {"x": 300, "y": 0},
          {"x": 300, "y": 300},
          {"x": 0, "y": 300}
        ]
      }
    ],
    "counts": [],
    "size": []
  },
  "bbox": null,
  "area_pixels": 90000,
  "mask_format": "polygon",
  "confidence": null,
  "review_status": "pending",
  "tags": [],
  "createdAt": "2025-10-06T23:29:32.917Z",
  "updatedAt": "2025-10-06T23:29:32.917Z",
  "__v": 0
}
```

---

#### Get Annotation by ID
`GET /api/annotations/:id`

**Request**
```bash
curl -X GET http://localhost:3000/api/annotations/68e4417f23fcf6cf1219e090 -H "Content-Type: application/json"
```

**Response**
```json
{
  "_id": "68e4417f23fcf6cf1219e090",
  "project_id": "68e43d08ae1630bf5f0a52d5",
  "image_id": "68e4415c54fcf6cf1219e088",
  "label": "road",
  "mask": "base64-encoded-mask-data",
  "bbox": [100, 200, 50, 50],
  "annotator": "user123",
  "createdAt": "2025-10-06T12:35:22.321Z",
  "updatedAt": "2025-10-06T12:35:22.321Z"
}
```

---

#### Query Annotations
`GET /api/annotations`

You can filter by label, annotator, or image:

**By label**
```bash
curl "http://localhost:3000/api/annotations?label=car"
```

**By annotator**
```bash
curl "http://localhost:3000/api/annotations?annotator=someAnnotator"
```

**By image**
```bash
curl "http://localhost:3000/api/annotations?image=68e44ae2ac37b9eaf98e28c1"
```

**Response**
```json
[
  {
    "_id": "68e450dc603d05abe89d7940",
    "image": "68e44ae2ac37b9eaf98e28c1",
    "project": "68e44a92ac37b9eaf98e28bf",
    "label": "car",
    "area_pixels": 90000,
    "mask_format": "polygon",
    "createdAt": "2025-10-06T23:29:32.917Z"
  }
]
```

---

#### Get Annotation Rank Within an Image
`GET /api/annotations/:id/rank?imageId=`

**Request**
```bash
curl "http://localhost:3000/api/annotations/68e450dc603d05abe89d7940/rank?imageId=68e44ae2ac37b9eaf98e28c1"
```

**Response**
```json
{
  "annotationId": "68e450dc603d05abe89d7940",
  "imageId": "68e44ae2ac37b9eaf98e28c1",
  "rank": 1,
  "total": 1,
  "area_pixels": 90000
}
```

---

## 🧾 License
This project is created for **technical assessment purposes** only.
