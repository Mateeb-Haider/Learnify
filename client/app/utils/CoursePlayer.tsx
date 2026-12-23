"use client";
import React, { FC, useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import { PlayCircle } from "lucide-react";

type Props = {
  videoUrl: string;
  title: string;
  /** Shown when the video can't be loaded (no VdoCipher id, or the request fails). */
  poster?: string;
};

const API = process.env.NEXT_PUBLIC_SERVER_URI || "http://localhost:8000/api/v1/";

const CoursePlayer: FC<Props> = ({ videoUrl, title, poster }) => {
  const [videoData, setVideoData] = useState({ otp: "", playbackInfo: "" });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    setVideoData({ otp: "", playbackInfo: "" });
    if (!videoUrl) return setFailed(true);

    axios
      .post(`${API}getVdoCipherOTP`, { videoId: videoUrl })
      .then((res) => {
        if (res.data?.otp && res.data?.playbackInfo) setVideoData(res.data);
        else setFailed(true);
      })
      .catch(() => setFailed(true));
  }, [videoUrl]);

  return (
    <div className="relative overflow-hidden rounded-xl bg-ink" style={{ paddingTop: "56.25%" }}>
      {videoData.otp && videoData.playbackInfo ? (
        <iframe
          src={`https://player.vdocipher.com/v2/?otp=${videoData.otp}&playbackInfo=${videoData.playbackInfo}&player=RkbYzJ2OFwH3K68q`}
          className="absolute inset-0 h-full w-full border-0"
          allowFullScreen
          allow="encrypted-media"
          title={title}
        />
      ) : (
        <div className="absolute inset-0">
          {poster && <Image src={poster} alt="" fill sizes="(max-width: 1024px) 100vw, 400px" className="object-cover opacity-80" />}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-black/70 to-black/10 text-white">
            {failed ? (
              <>
                <PlayCircle className="h-12 w-12 opacity-90" strokeWidth={1.5} />
                <span className="text-sm font-medium">Preview video coming soon</span>
              </>
            ) : (
              <span className="text-sm text-white/80">Loading preview…</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursePlayer;
