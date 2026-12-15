export class BrowserPathTracingProvider {
    constructor(options?: {});
    width: number;
    height: number;
    maxBounces: number;
    seed: number;
    samplesPerCall: number;
    environment: any;
    materials: any[];
    triangles: any[];
    spheres: any[];
    bvh: any;
    camera: {
        position: {
            x: number;
            y: number;
            z: number;
        };
        forward: {
            x: number;
            y: number;
            z: number;
        };
        right: {
            x: number;
            y: number;
            z: number;
        };
        up: {
            x: number;
            y: number;
            z: number;
        };
        fov: any;
        aperture: number;
        focusDistance: any;
    };
    stats: {
        builds: number;
        renders: number;
        samples: number;
        rays: number;
        shadowRays: number;
        triangleTests: number;
        sphereTests: number;
        bvhNodes: number;
    };
    setSize(width: any, height: any): this;
    setScene(scene?: {}): this;
    setCamera(camera?: {}): this;
    reset(): this;
    cameraRay(x: any, y: any, rng: any): {
        origin: {
            x: number;
            y: number;
            z: number;
        };
        direction: {
            x: number;
            y: number;
            z: number;
        };
    };
    intersect(ray: any, maximum?: number): {
        distance: number;
        point: {
            x: any;
            y: any;
            z: any;
        };
        normal: any;
        front: boolean;
        material: any;
        primitive: any;
    };
    environmentColor(direction: any): {
        x: number;
        y: number;
        z: number;
    };
    trace(ray: any, rng: any): {
        x: number;
        y: number;
        z: number;
    };
    renderSample(scene: any, camera: any, options?: {}): Promise<Float32Array<ArrayBuffer>>;
    _scene: any;
    report(): {
        width: number;
        height: number;
        maxBounces: number;
        samplesPerCall: number;
        scene: {
            materials: number;
            triangles: number;
            spheres: number;
            bvh: boolean;
        };
        stats: {
            builds: number;
            renders: number;
            samples: number;
            rays: number;
            shadowRays: number;
            triangleTests: number;
            sphereTests: number;
            bvhNodes: number;
        };
        limitations: {
            backend: string;
            materials: string;
        };
    };
}
export class SpectralPathTracingProvider extends BrowserPathTracingProvider {
    minimumWavelength: any;
    maximumWavelength: any;
    wavelengthSamples: number;
    wavelengths: Float32Array<ArrayBuffer>;
    spectralMaterials: any[];
    observer: {
        values: {
            x: number;
            y: number;
            z: number;
        }[];
        normalization: number;
    };
    observerAt(wavelength: any): {
        x: number;
        y: number;
        z: number;
    };
    buildObserver(): {
        values: {
            x: number;
            y: number;
            z: number;
        }[];
        normalization: number;
    };
    rgbSpectrum(rgb: any): Float32Array<ArrayBuffer>;
    setScene(scene?: {}): this;
    wavelengthIOR(material: any, wavelength: any): any;
    thinFilm(material: any, wavelength: any, cosine: any): number;
    traceWavelength(ray: any, rng: any, wavelengthIndex: any): number;
    spectralToRGB(value: any, index: any): {
        x: number;
        y: number;
        z: number;
    };
    report(): {
        spectral: {
            minimumWavelength: any;
            maximumWavelength: any;
            wavelengthSamples: number;
            materials: number;
        };
        limitations: {
            backend: string;
            sampling: string;
            materials: string;
        };
        width: number;
        height: number;
        maxBounces: number;
        samplesPerCall: number;
        scene: {
            materials: number;
            triangles: number;
            spheres: number;
            bvh: boolean;
        };
        stats: {
            builds: number;
            renders: number;
            samples: number;
            rays: number;
            shadowRays: number;
            triangleTests: number;
            sphereTests: number;
            bvhNodes: number;
        };
    };
}
