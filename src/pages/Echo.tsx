import { useState, useRef, useEffect, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
} from "lucide-react";
import { resolveAddressToPrecinct } from "../modules/lojicBridge";
import { getBallotForPrecinct } from "../modules/ballotData";
import { buildVoiceScript, VoiceReader } from "../modules/echoVoice";
import type { Race, Amendment } from "../modules/ballotData";
import "./Echo.css";

type Step = "address" | "loading" | "ready" | "playing" | "done";

interface ScriptItem {
  item: Race | Amendment;
  explanation: string;
  index: number;
}

export default function Echo() {
  const [step, setStep] = useState<Step>("address");
  const [address, setAddress] = useState("");
  const [precinct, setPrecinct] = useState("");
  const [_neighborhood, setNeighborhood] = useState("");
  const [script, setScript] = useState<ScriptItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [_speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");
  const readerRef = useRef<VoiceReader | null>(null);

  useEffect(() => {
    readerRef.current = new VoiceReader();
    return () => {
      readerRef.current?.stop();
    };
  }, []);

  const handleAddressSubmit = async () => {
    if (!address.trim()) return;
    setStep("loading");
    setError("");
    try {
      const geo = await resolveAddressToPrecinct(address);
      const ballot = getBallotForPrecinct(geo.precinct);
      const built = await buildVoiceScript(ballot, geo.neighborhood);
      setPrecinct(geo.precinctLabel);
      setNeighborhood(geo.neighborhood);
      setScript(built);
      setCurrent(0);
      setStep("ready");
    } catch (err) {
      setError(
        "Could not resolve that address. Try entering just your street name and zip code.",
      );
      setStep("address");
    }
  };

  const speakItem = useCallback(
    (index: number) => {
      if (!readerRef.current || !script[index]) return;
      const item = script[index];
      const officeLabel =
        item.item.type === "amendment"
          ? `Amendment ${(item.item as Amendment).number}: ${(item.item as Amendment).title}`
          : `Race ${index + 1} of ${script.length}: ${(item.item as Race).office}`;

      const fullText = `${officeLabel}. ${item.explanation}`;
      setSpeaking(true);
      setStep("playing");
      readerRef.current.speak(fullText, () => {
        setSpeaking(false);
        if (index < script.length - 1) {
          setTimeout(() => speakItem(index + 1), 800);
          setCurrent(index + 1);
        } else {
          setStep("done");
        }
      });
    },
    [script],
  );

  const handlePlay = () => {
    setCurrent(0);
    speakItem(0);
  };

  const handleStop = () => {
    readerRef.current?.stop();
    setSpeaking(false);
    setStep("ready");
  };

  const handleNav = (dir: "prev" | "next") => {
    readerRef.current?.stop();
    setSpeaking(false);
    const next =
      dir === "next"
        ? Math.min(current + 1, script.length - 1)
        : Math.max(current - 1, 0);
    setCurrent(next);
    setTimeout(() => speakItem(next), 100);
  };

  const handleReset = () => {
    readerRef.current?.stop();
    setStep("address");
    setAddress("");
    setScript([]);
    setCurrent(0);
    setSpeaking(false);
  };

  const currentItem = script[current];
  const isAmendment = currentItem?.item.type === "amendment";
  const raceItem = !isAmendment ? (currentItem?.item as Race) : null;
  const amendItem = isAmendment ? (currentItem?.item as Amendment) : null;

  return (
    <div className="echo-wrap">
      <div className="cd-page-header">
        <h1 className="cd-page-title">Echo Unified Voice</h1>
        <p className="cd-page-subtitle">
          Voice-first voter education · No literacy required · IRQ_6
        </p>
      </div>

      {step === "address" && (
        <div className="echo-card echo-address-card">
          <div className="echo-icon-ring">
            <Volume2 size={28} color="#8B1A1A" aria-hidden="true" />
          </div>
          <h2 className="echo-card-title">Hear your ballot</h2>
          <p className="echo-card-body">
            Enter your address. We will tell you every race on your November
            ballot — in plain language, out loud. No reading required.
          </p>
          <div className="echo-input-row">
            <input
              className="echo-input"
              type="text"
              placeholder="Enter your Louisville address or zip code"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddressSubmit()}
              aria-label="Your address"
            />
            <button
              className="echo-btn-primary"
              onClick={handleAddressSubmit}
              disabled={!address.trim()}
              aria-label="Find my ballot"
            >
              Find my ballot
            </button>
          </div>
          {error && <p className="echo-error">{error}</p>}
          <p className="echo-privacy">
            Your address is used only to find your precinct. It is never stored.
          </p>
        </div>
      )}

      {step === "loading" && (
        <div className="echo-card echo-loading-card">
          <div className="echo-spinner" aria-label="Loading your ballot" />
          <p className="echo-loading-text">Finding your ballot…</p>
        </div>
      )}

      {(step === "ready" || step === "playing" || step === "done") &&
        currentItem && (
          <div className="echo-ballot-wrap">
            <div className="echo-precinct-bar">
              <span className="echo-precinct-label">{precinct}</span>
              <span className="echo-precinct-count">
                {script.length} items on your ballot
              </span>
            </div>

            <div className="echo-item-card">
              <div className="echo-item-header">
                <span className="echo-item-type">
                  {isAmendment
                    ? "Constitutional Amendment"
                    : raceItem?.type === "federal"
                      ? "Federal Race"
                      : raceItem?.type === "state"
                        ? "State Race"
                        : raceItem?.type === "judicial"
                          ? "Judge"
                          : "Local Race"}
                </span>
                <span className="echo-item-counter">
                  {current + 1} of {script.length}
                </span>
              </div>

              <h2 className="echo-item-title">
                {isAmendment ? amendItem?.title : raceItem?.office}
              </h2>

              {!isAmendment && raceItem && raceItem.candidates.length > 0 && (
                <div className="echo-candidates">
                  {raceItem.candidates.map((c, i) => (
                    <div key={i} className="echo-candidate">
                      <span className="echo-candidate-name">{c.name}</span>
                      <span
                        className={`echo-candidate-party echo-party-${c.party.toLowerCase().replace(/\s/g, "-")}`}
                      >
                        {c.party}
                        {c.incumbent ? " · Current" : ""}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="echo-explanation">{currentItem.explanation}</div>
            </div>

            <div className="echo-controls">
              {step === "ready" && (
                <button
                  className="echo-play-btn"
                  onClick={handlePlay}
                  aria-label="Play ballot explanation"
                >
                  <Volume2 size={22} aria-hidden="true" />
                  Read my ballot aloud
                </button>
              )}

              {step === "playing" && (
                <>
                  <button
                    className="echo-nav-btn"
                    onClick={() => handleNav("prev")}
                    disabled={current === 0}
                    aria-label="Previous item"
                  >
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <button
                    className="echo-stop-btn"
                    onClick={handleStop}
                    aria-label="Stop reading"
                  >
                    <VolumeX size={20} aria-hidden="true" />
                    Stop
                  </button>
                  <button
                    className="echo-nav-btn"
                    onClick={() => handleNav("next")}
                    disabled={current === script.length - 1}
                    aria-label="Next item"
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </>
              )}

              {step === "done" && (
                <div className="echo-done-wrap">
                  <p className="echo-done-text">
                    You have heard every item on your ballot. You are ready to
                    vote.
                  </p>
                  <button
                    className="echo-play-btn"
                    onClick={handlePlay}
                    aria-label="Hear ballot again"
                  >
                    <RotateCcw size={18} aria-hidden="true" />
                    Hear it again
                  </button>
                </div>
              )}
            </div>

            <div className="echo-progress">
              {script.map((_, i) => (
                <button
                  key={i}
                  className={`echo-progress-dot${i === current ? " active" : ""}${i < current ? " done" : ""}`}
                  onClick={() => {
                    readerRef.current?.stop();
                    setCurrent(i);
                    setStep("ready");
                  }}
                  aria-label={`Go to item ${i + 1}`}
                />
              ))}
            </div>

            <button
              className="echo-reset-btn"
              onClick={handleReset}
              aria-label="Start over with a different address"
            >
              ← Different address
            </button>
          </div>
        )}
    </div>
  );
}
