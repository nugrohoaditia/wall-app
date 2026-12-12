export function WallSkeleton() {
    return (
        <>
            <p className="sr-only" role="status">
                Loading wall content
            </p>
            <main
                className="page loading-wall"
                aria-busy="true"
                aria-hidden="true"
                inert
            >
                <header className="topbar">
                    <span className="skeleton-block skeleton-logo" />
                    <span className="skeleton-block skeleton-top-note" />
                </header>
                <section className="welcome">
                    <div className="skeleton-welcome">
                        <span className="skeleton-block skeleton-heading" />
                        <span className="skeleton-block skeleton-subheading" />
                    </div>
                    <span className="skeleton-block skeleton-art" />
                </section>
                <div className="layout">
                    <aside className="sidebar">
                        <div className="card skeleton-profile">
                            <div className="skeleton-cover skeleton-block" />
                            <div className="skeleton-profile-inner">
                                <span className="skeleton-block skeleton-avatar" />
                                <span className="skeleton-block skeleton-name" />
                                <span className="skeleton-block skeleton-line" />
                                <span className="skeleton-block skeleton-line short" />
                                <div className="profile-divider" />
                                <span className="skeleton-block skeleton-line short" />
                                <span className="skeleton-block skeleton-line" />
                            </div>
                        </div>
                    </aside>
                    <section className="wall">
                        <div className="skeleton-wall-heading">
                            <span className="skeleton-block skeleton-title" />
                            <span className="skeleton-block skeleton-line" />
                        </div>
                        <div className="composer card">
                            <div className="skeleton-composer-head">
                                <span className="skeleton-block skeleton-small-avatar" />
                                <span className="skeleton-block skeleton-title" />
                            </div>
                            <span className="skeleton-block skeleton-label" />
                            <span className="skeleton-block skeleton-input" />
                            <span className="skeleton-block skeleton-photo" />
                            <span className="skeleton-block skeleton-label" />
                            <span className="skeleton-block skeleton-textarea" />
                            <span className="skeleton-block skeleton-button" />
                        </div>
                        <div className="skeleton-feed-heading">
                            <span className="skeleton-block skeleton-title" />
                        </div>
                        <div className="card skeleton-post">
                            <span className="skeleton-block skeleton-small-avatar" />
                            <div className="skeleton-post-lines">
                                <span className="skeleton-block skeleton-name" />
                                <span className="skeleton-block skeleton-line" />
                                <span className="skeleton-block skeleton-line short" />
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
