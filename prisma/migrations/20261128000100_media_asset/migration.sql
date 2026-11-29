CREATE TABLE "MediaAsset" (
    "mediaId" TEXT NOT NULL,
    "bytes" BYTEA NOT NULL,
    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("mediaId")
);
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_mediaId_fkey"
FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;