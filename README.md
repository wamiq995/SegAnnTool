# Segmentation Annotation Backend Home Assignment

Stack: Node.js + TypeScript + Express + MongoDB (Mongoose)

## Features
- Create and manage projects
- Upload/register images (local uploads stored in `uploads/`)
- Save segmentation annotations (polygon)
- Retrieve annotations by ID, label, annotator, and image
- Compute area and rank within an image
- Track project progress (annotated images / total images)

## Quick start

1. Copy `.env.example` to `.env` and set `MONGODB_URI` (MongoDB Atlas URI).
2. Install dependencies:
   ```
   npm install
   ```
3. Run locally:
   ```
   npm run dev
   ```
4. Server runs at `http://localhost:3000`

## Endpoints

- `GET  /api/projects/:id`                   — get project
## Request
curl -X GET http://localhost:3000/api/projects/68e43d08ae1630bf5f0a52d5 -H "Content-Type: application/json"
# Response
{
   "_id":"68e43d08ae1630bf5f0a52d5","name":"Demo Project",
   "description":"Test project","owner":null,
   "status":"created","createdAt":"2025-10-06T22:04:56.981Z",
   "updatedAt":"2025-10-06T22:04:56.981Z","__v":0
}


- `GET  /api/annotations/:id`                — get annotation
## Request
curl -X GET http://localhost:3000/api/annotations/68e4417f23fcf6cf1219e090 -H "Content-Type: application/json"
# Response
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


- `POST /api/projects`                       — create project
## Request
curl.exe -X POST http://localhost:3000/api/projects -H "Content-Type: application/json" -d "{\"name\":\"Demo Project\",\"description\":\"Test project\"}"
# Response
{
   "name":"Demo Project","description":"Test project",
   "owner":null,"status":"created","_id":"68e44a92ac37b9eaf98e28bf",
   "createdAt":"2025-10-06T23:02:42.543Z","updatedAt":"2025-10-06T23:02:42.543Z","__v":0
}


- `POST /api/projects/:id/images`            — register/upload image to a project
## Request
curl.exe -X POST http://localhost:3000/api/projects/68e44a92ac37b9eaf98e28bf/images -H "Content-Type: application/json" -d "{\"filename\":\"img1.jpg\",\"width\":800,\"height\":600,\"origin_url\":\"http://example.com/img1.jpg\"}"
# Response
{
   "project":"68e44a92ac37b9eaf98e28bf","filename":"img1.jpg",
   "origin_url":"http://example.com/img1.jpg","storage_uri":null,
   "width":800,"height":600,"_id":"68e44ae2ac37b9eaf98e28c1","createdAt":"2025-10-06T23:04:02.140Z","updatedAt":"2025-10-06T23:04:02.140Z","__v":0
}


- `GET  /api/projects/:id/images`            — list images
## Request
curl http://localhost:3000/api/projects/68e44a92ac37b9eaf98e28bf/images
# Response
{
   "_id":"68e44ae2ac37b9eaf98e28c1","project":"68e44a92ac37b9eaf98e28bf",
   "filename":"img1.jpg","origin_url":"http://example.com/img1.jpg",
   "storage_uri":null,"width":800,"height":600,
   "createdAt":"2025-10-06T23:04:02.140Z",
   "updatedAt":"2025-10-06T23:04:02.140Z","__v":0
}

- `POST /api/annotations`                    — create annotation
## Request
curl -X POST http://localhost:3000/api/annotations -H "Content-Type: application/json" -d "{\"image\":\"68e44ae2ac37b9eaf98e28c1\",\"project\":\"68e44a92ac37b9eaf98e28bf\",\"annotator\":null,\"label\":\"car\",\"mask\":{\"type\":\"polygon\",\"polygons\":[{\"points\":[{\"x\":0,\"y\":0},{\"x\":300,\"y\":0},{\"x\":300,\"y\":300},{\"x\":0,\"y\":300}]}]}}"
# Response
{
   "image":"68e44ae2ac37b9eaf98e28c1","project":"68e44a92ac37b9eaf98e28bf",
   "annotator":null,"label":"car","mask":{"type":"polygon",
   "polygons":[{"points":[{"x":0,"y":0},{"x":300,"y":0},{"x":300,"y":300},{"x":0,"y":300}]}],
   "counts":[],"size":[]},"bbox":null,"area_pixels":90000,"mask_format":"polygon","confidence":null,"review_status":"pending","tags":[],"_id":"68e450dc603d05abe89d7940","createdAt":"2025-10-06T23:29:32.917Z","updatedAt":"2025-10-06T23:29:32.917Z","__v":0
}

- `GET  /api/annotations`                    — query by ?label - query by ?annotator - query by ?image
## Request
Get annotation by label
curl "http://localhost:3000/api/annotations?label=car"
## Request
Get annotation by annotator (string or ObjectId)
curl "http://localhost:3000/api/annotations?annotator=someAnnotator"
## Request
Get annotation by ID
curl "http://localhost:3000/api/annotations/?image=68e44ae2ac37b9eaf98e28c1"
# Response
{
   "_id":"68e450dc603d05abe89d7940","image":"68e44ae2ac37b9eaf98e28c1","project":"68e44a92ac37b9eaf98e28bf","annotator":null,"label":"car","mask":{"type":"polygon","polygons":[{"points":[{"x":0,"y":0},{"x":300,"y":0},{"x":300,"y":300},{"x":0,"y":300}]}],"counts":[],"size":[]},"bbox":null,"area_pixels":90000,"mask_format":"polygon","confidence":null,"review_status":"pending","tags":[],"createdAt":"2025-10-06T23:29:32.917Z","updatedAt":"2025-10-06T23:29:32.917Z","__v":0
}

- `GET  /api/annotations/:id/rank?imageId=`  — Get relative rank of an annotation within its image
## Request
curl "http://localhost:3000/api/annotations/68e450dc603d05abe89d7940/rank?imageId=68e44ae2ac37b9eaf98e28c1"
# Response
{
   "annotationId":"68e450dc603d05abe89d7940","imageId":"68e44ae2ac37b9eaf98e28c1",
   "rank":1,"total":1,"area_pixels":90000
}

- `GET  /api/projects/:id/progress`          — get project progress summary (annotated images / total)
## Request
curl http://localhost:3000/api/projects/68e44a92ac37b9eaf98e28bf/progress
# Response
{
   "projectId":"68e44a92ac37b9eaf98e28bf","totalImages":1,"annotatedCount":1,"percent":100
}