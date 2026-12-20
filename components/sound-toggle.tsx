"use client";
import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isMuted, listenToSound, toggleSound } from "@/lib/interaction-sound";

export default function SoundToggle({ className = "", label = false }: {
  className?: string;
  label?: boolean;
}) {
  const muted = useSyncExternalStore(listenToSound, isMuted, () => false);
  const action = muted ? "Ativar sons" : "Silenciar sons";
  const Icon = muted ? VolumeX : Volume2;
  return (
    <button type="button" className={"sound-toggle " + className}
      title={action} aria-label={action} onClick={toggleSound}>
      <Icon size={18} aria-hidden="true" />{label && action}
    </button>
  );
}
