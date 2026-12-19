import { Component, type ReactNode } from 'react';
import { site } from '../content/site.ts';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

// If a tab's code can't load (e.g. the site was updated while the page was open and
// the old file is gone), show a short message with a Reload button instead of a
// blank page. React only supports this "error boundary" as a class component, which
// is the one exception to the function-components rule in AGENTS.md.
export class TabErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <p>{site.tabLoadError}</p>
        <button type="button" onClick={() => window.location.reload()}>
          {site.reload}
        </button>
      </div>
    );
  }
}
