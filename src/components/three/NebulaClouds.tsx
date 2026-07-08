import { domains } from '../../data/knowledgeGraph';
import { DomainGalaxy } from './DomainGalaxy';

export function NebulaClouds() {
  return (
    <group>
      {domains.map((domain) => (
        <DomainGalaxy
          key={domain.id}
          center={domain.center}
          color={domain.color}
          domainId={domain.id}
        />
      ))}
    </group>
  );
}
