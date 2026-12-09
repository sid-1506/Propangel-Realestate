import { PillButton } from '../components/ui';

export default function NotFound() {
  return (
    <div className="page notfound">
      <div className="container">
        <p className="eyebrow">
          <span className="eyebrow__dot" />
          404
        </p>
        <h1 className="h1">This address isn’t on our map.</h1>
        <PillButton to="/" title="Home">
          Back to home
        </PillButton>
      </div>
    </div>
  );
}
