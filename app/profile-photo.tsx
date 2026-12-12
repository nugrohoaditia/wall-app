"use client";

import Image from "next/image";
import { useState } from "react";

export function ProfilePhoto() {
    const [status, setStatus] = useState<"loading" | "ready" | "error">(
        "loading",
    );

    return (
        <div className="avatar profile-photo" data-status={status}>
            {status !== "error" ? (
                <Image
                    src="/profil.jpg"
                    alt="Portrait of Greg Wientjes"
                    width={200}
                    height={200}
                    onLoad={() => setStatus("ready")}
                    onError={() => setStatus("error")}
                />
            ) : (
                <span className="sr-only">Profile photo unavailable</span>
            )}
        </div>
    );
}
