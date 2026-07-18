const DEG_TO_RAD = Math.PI / 180;
const MIN_VISIBLE_DEPTH = 0.12;
const COBE_SPHERE_RADIUS = 0.8;
const LABEL_CLUSTER_DISTANCE = 10;

export type GlobeProjection = {
  viewX: number;
  viewY: number;
  viewZ: number;
  visible: boolean;
};

export type ProjectedGlobeLabel = {
  x: number;
  y: number;
  visible: boolean;
  flag: string;
  label: string;
};

export type GlobeLabelCluster = {
  x: number;
  y: number;
  markers: ProjectedGlobeLabel[];
};

export function getGlobeProjectionRadius(scale = 1): number {
  return COBE_SPHERE_RADIUS * scale * 50;
}

export function clusterGlobeLabels(
  labels: ProjectedGlobeLabel[],
): GlobeLabelCluster[] {
  return labels.filter((label) => label.visible).reduce<GlobeLabelCluster[]>(
    (clusters, label) => {
      const cluster = clusters.find(
        (candidate) =>
          Math.hypot(candidate.x - label.x, candidate.y - label.y) <
          LABEL_CLUSTER_DISTANCE,
      );

      if (!cluster) {
        clusters.push({ x: label.x, y: label.y, markers: [label] });
        return clusters;
      }

      const markerCount = cluster.markers.length;
      cluster.x = (cluster.x * markerCount + label.x) / (markerCount + 1);
      cluster.y = (cluster.y * markerCount + label.y) / (markerCount + 1);
      cluster.markers.push(label);
      return clusters;
    },
    [],
  );
}

export function projectGlobeLocation(
  [latitude, longitude]: [number, number],
  phi: number,
  theta: number,
): GlobeProjection {
  const latitudeRadians = latitude * DEG_TO_RAD;
  const longitudeRadians = longitude * DEG_TO_RAD - Math.PI;
  const latitudeCosine = Math.cos(latitudeRadians);
  const globeX = -latitudeCosine * Math.cos(longitudeRadians);
  const globeY = Math.sin(latitudeRadians);
  const globeZ = latitudeCosine * Math.sin(longitudeRadians);
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosTheta = Math.cos(theta);
  const sinTheta = Math.sin(theta);

  // COBE maps screen coordinates to the globe with L. HTML labels need L^-1,
  // which is transpose(L), to project the same geographic point to the screen.
  const viewX = globeX * cosPhi + globeZ * sinPhi;
  const viewY =
    globeX * sinPhi * sinTheta +
    globeY * cosTheta -
    globeZ * cosPhi * sinTheta;
  const viewZ =
    -globeX * sinPhi * cosTheta +
    globeY * sinTheta +
    globeZ * cosPhi * cosTheta;

  return {
    viewX,
    viewY,
    viewZ,
    visible: viewZ > MIN_VISIBLE_DEPTH,
  };
}
