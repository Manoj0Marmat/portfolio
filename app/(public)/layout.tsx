import { EasterEggs } from "@/components/flourish/EasterEggs";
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
      ambientPlaylistId={settings.ambientPlaylistId}
      ambientVolume={settings.ambientVolume}
      enterGateEnabled={settings.enterGateEnabled}
    >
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
