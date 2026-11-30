import type {
  ProfileHeaderView,
  ProfileStatView,
} from "@/lib/heyhaam/profile";

type ProfileAsideProps = {
  header: ProfileHeaderView | null;
  stats: ProfileStatView[];
  loading?: boolean;
};

/**
 * Right rail on /profile — Reddit-style identity + stats instead of trending.
 */
export function ProfileAside({ header, stats, loading }: ProfileAsideProps) {
  return (
    <aside className="trending-panel profile-aside" aria-label="profile summary">
      <div className="trending-panel__stack">
        <div className="trending-box profile-aside__card">
          {loading || !header ? (
            <div className="profile-aside__loading" aria-busy="true">
              <div className="skeleton skeleton--line skeleton--line-mid" />
              <div className="skeleton skeleton--line skeleton--line-short" />
              <div className="skeleton skeleton--block" />
            </div>
          ) : (
            <>
              <div className="profile-aside__identity">
                <div
                  className="profile-aside__avatar"
                  style={{
                    background: `linear-gradient(160deg, color-mix(in srgb, ${header.avatarColor} 45%, white), ${header.avatarColor}, color-mix(in srgb, ${header.avatarColor} 70%, black))`,
                  }}
                  aria-hidden
                >
                  {header.avatarEmoji}
                </div>
                <div className="profile-aside__names">
                  <p className="profile-aside__handle">{header.handleLabel}</p>
                  <p className="profile-aside__location">{header.locationLine}</p>
                </div>
              </div>

              {header.bio !== "no bio yet" ? (
                <p className="profile-aside__bio">{header.bio}</p>
              ) : null}

              <dl className="profile-aside__stats" aria-label="profile stats">
                {stats.map((stat) => (
                  <div key={stat.id} className="profile-aside__stat">
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
