import { createTrack } from "../actions";
import { TrackForm } from "../TrackForm";

export default function NewTrackPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New track</h1>
      <TrackForm action={createTrack} />
    </div>
  );
}
