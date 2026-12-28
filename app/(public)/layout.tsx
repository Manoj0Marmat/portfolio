import { Atmosphere } from "@/components/flourish/Atmosphere";
import { Cursor } from "@/components/flourish/Cursor";
import { EasterEggs } from "@/components/flourish/EasterEggs";
import { ScrollProgress } from "@/components/flourish/ScrollProgress";
import { CommandPalette } from "@/components/palette/CommandPalette";
import { LenisProvider } from "@/components/providers/LenisProvider";
import { PlayerProvider } from "@/components/providers/PlayerProvider";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { getPlaylistsWithTracks, getSettings } from "@/lib/db/queries";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, playlists] = await Promise.all([
    getSettings(),
    getPlaylistsWithTracks(),
  ]);

  return (
    <PlayerProvider
      playlists={playlists}
      ambientTrackId={settings.flourishes.ambientTrackId}
      ambientPlaylistId={settings.ambientPlaylistId}
      ambientVolume={settings.ambientVolume}
      weatherMusic={settings.flourishes.weatherMusic ?? true}
      enterGateEnabled={
        settings.flourishes.weatherMusic === undefined ||
        settings.enterGateEnabled
      }
    >
      <ScrollProgress />
      <Cursor />
      <Atmosphere />
      <SiteNav />
      <LenisProvider>
        <div className="flex-1">{children}</div>
      </LenisProvider>
      <SiteFooter social={settings.socialLinks} />
      {settings.flourishes.commandPalette ? (
        <CommandPalette playlists={playlists} />
      ) : null}
      {settings.flourishes.easterEggs ? <EasterEggs /> : null}
    </PlayerProvider>
  );
}
