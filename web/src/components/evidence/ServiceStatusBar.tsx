/** Estado de los servicios (spec 026, FR-022): forma y texto, no solo color; razón y acción a la vista. */
import { useT } from "../../i18n";
import type { ServiceStatus } from "../../lib/types";

export function ServiceStatusBar({ services }: { services: ServiceStatus[] }) {
  const e = useT().evidence;
  return (
    <section aria-labelledby="services-title" className="services">
      <h2 className="panel-title" id="services-title">
        {e.servicesTitle}
      </h2>
      <ul className="services__list">
        {services.map((service) => (
          <li className="service" data-status={service.status} key={service.id}>
            <span aria-hidden="true" className="service__mark" />
            <span className="service__name">{service.label}</span>
            <span className="service__state">{e.serviceStatus[service.status]}</span>
            <span className="service__reason">{service.reason}</span>
            {service.action ? <span className="service__action">{e.serviceAction(service.action)}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
