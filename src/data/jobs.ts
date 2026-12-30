import {
  type LucideIcon,
  Filter, ThermometerSun, ShieldCheck, CheckCircle2,
  Truck, PackageCheck, Route, Wrench,
  Handshake, TrendingUp, Users, ClipboardList,
  Sun,
} from 'lucide-react';

export interface JobResponsibility {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface Job {
  slug: string;
  title: string;
  location: string;
  shift: string;
  shiftIcon: LucideIcon;
  type: string;
  summary: string;
  description: string;
  responsibilities: JobResponsibility[];
  requirements: string[];
  // Set to publish the job to Google for Jobs (JobPosting data): when it went up, and
  // until when it is open. Listings past validThrough drop out of Google.
  postedAt?: string;
  validThrough?: string;
}

export const jobs: Job[] = [
  {
    slug: 'ayudante-de-cocina',
    postedAt: '2026-12-14',
    validThrough: '2027-02-12',
    title: 'Ayudante de Cocina',
    location: 'Bávaro, República Dominicana',
    shift: 'Turno diurno',
    shiftIcon: Sun,
    type: 'Tiempo completo',
    summary: 'Ayudante de cocina en Bávaro, turno de día: colar y cambiar el aceite de las freidoras y mantenerlas limpias. Trabajo sencillo, no necesita experiencia.',
    description:
      'Buscamos un ayudante de cocina para turno de día en Bávaro. El trabajo es sencillo: colar (filtrar) y cambiar el aceite de las freidoras, mantenerlas limpias y anotar lo que hizo en una hoja. Si ha trabajado en una cocina, mejor, pero no es obligatorio.',
    responsibilities: [
      {
        icon: Filter,
        title: 'Colar y cambiar el aceite',
        description: 'Pasar el aceite de las freidoras por el filtro y cambiarlo cuando le toca, más o menos cada 8 a 10 horas de uso.',
      },
      {
        icon: ThermometerSun,
        title: 'Revisar la temperatura',
        description: 'Mirar el termómetro de la freidora durante el turno y anotar la temperatura.',
      },
      {
        icon: ShieldCheck,
        title: 'Limpieza y cuidado',
        description: 'Mantener las freidoras y el área limpias, y manejar el aceite caliente con cuidado y con el equipo de protección.',
      },
      {
        icon: CheckCircle2,
        title: 'Anotar lo que hizo',
        description: 'Llenar una hoja sencilla con cada colada y cada cambio de aceite.',
      },
    ],
    requirements: [
      'Disponible de día, tiempo completo',
      'Responsable y puntual',
      'Experiencia en cocina ayuda, pero no es obligatoria',
      'Vivir en Bávaro o cerca (Verón, Friusa, Punta Cana)',
    ],
  },
  {
    slug: 'chofer',
    title: 'Chofer / Repartidor',
    location: 'Bávaro, República Dominicana',
    shift: 'Turno diurno',
    shiftIcon: Sun,
    type: 'Tiempo completo',
    summary: 'Entrega de productos Bonlife a restaurantes, hoteles y negocios de la zona de Bávaro.',
    description:
      'Bonlife busca un chofer/repartidor para la zona de Bávaro, responsable de entregar productos a clientes de forma puntual y segura, manteniendo el vehículo y la mercancía en buen estado durante toda la ruta.',
    responsibilities: [
      {
        icon: Truck,
        title: 'Entrega de productos',
        description: 'Transportar y entregar pedidos a restaurantes, hoteles y negocios de foodservice según la ruta y horario asignados.',
      },
      {
        icon: Route,
        title: 'Cumplimiento de rutas',
        description: 'Seguir las rutas de entrega planificadas de forma eficiente, cumpliendo los horarios acordados con cada cliente.',
      },
      {
        icon: PackageCheck,
        title: 'Carga y documentación',
        description: 'Verificar que la carga corresponda a cada pedido, y manejar la documentación de entrega (facturas, remisiones, firmas de recibido).',
      },
      {
        icon: Wrench,
        title: 'Cuidado del vehículo',
        description: 'Mantener el vehículo limpio y en buenas condiciones, reportando cualquier desperfecto de forma oportuna.',
      },
    ],
    requirements: [
      'Licencia de conducir vigente',
      'Experiencia previa como conductor o repartidor',
      'Conocimiento de las rutas y zonas de Bávaro / Punta Cana',
      'Responsable, puntual y con buena actitud de servicio',
      'Buena condición física para carga y descarga de mercancía',
      'Disponibilidad de tiempo completo',
    ],
  },
  {
    slug: 'vendedora',
    title: 'Vendedora',
    location: 'Bávaro, República Dominicana',
    shift: 'Turno diurno',
    shiftIcon: Sun,
    type: 'Tiempo completo',
    summary: 'Ventas y atención a restaurantes, hoteles y negocios de foodservice en la zona de Bávaro.',
    description:
      'Bonlife busca una vendedora para la zona de Bávaro, encargada de visitar restaurantes, hoteles y negocios de comida, generar nuevas cuentas y dar seguimiento a clientes existentes para hacer crecer las ventas en la zona.',
    responsibilities: [
      {
        icon: Handshake,
        title: 'Visitas comerciales',
        description: 'Visitar restaurantes, hoteles y negocios de foodservice en Bávaro para presentar el catálogo de productos Bonlife.',
      },
      {
        icon: TrendingUp,
        title: 'Generación de clientes',
        description: 'Prospectar y captar nuevos clientes, y dar seguimiento a las oportunidades de venta hasta cerrarlas.',
      },
      {
        icon: Users,
        title: 'Relación con clientes',
        description: 'Mantener y fortalecer la relación con clientes actuales, asegurando su satisfacción y recompra.',
      },
      {
        icon: ClipboardList,
        title: 'Gestión de pedidos',
        description: 'Tomar y coordinar pedidos con el equipo de logística, y llevar seguimiento de metas de ventas mensuales.',
      },
    ],
    requirements: [
      'Experiencia previa en ventas (preferible en foodservice o HORECA)',
      'Excelentes habilidades de comunicación y negociación',
      'Disponibilidad para movilizarse dentro de la zona de Bávaro',
      'Orientada a resultados y cumplimiento de metas',
      'Conocimiento de la zona turística de Bávaro / Punta Cana',
      'Responsable, proactiva y con buena presencia',
    ],
  },
];

// Renamed jobs: old slugs still used by running ads.
const RENAMED: Record<string, string> = { 'filtracion-aceite': 'ayudante-de-cocina' };
export const getJobBySlug = (slug: string | undefined) =>
  jobs.find((job) => job.slug === (slug && RENAMED[slug] ? RENAMED[slug] : slug));
