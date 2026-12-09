package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.LinkedHashMap;
import java.util.Map;

/** Constructor mínimo de JPQL con condiciones opcionales: solo agrega la condición si el valor no es nulo. */
final class ConsultaJpql {

    private final StringBuilder jpql;
    private final Map<String, Object> parametros = new LinkedHashMap<>();
    private boolean conWhere;

    ConsultaJpql(String base) {
        this.jpql = new StringBuilder(base);
        this.conWhere = base.contains(" where ");
    }

    ConsultaJpql y(String condicion, String parametro, Object valor) {
        if (valor != null) {
            jpql.append(conWhere ? " and " : " where ").append(condicion);
            conWhere = true;
            parametros.put(parametro, valor);
        }
        return this;
    }

    /** Condición fija sin parámetros, aplicada solo si {@code aplicar}. */
    ConsultaJpql y(String condicion, boolean aplicar) {
        if (aplicar) {
            jpql.append(conWhere ? " and " : " where ").append(condicion);
            conWhere = true;
        }
        return this;
    }

    ConsultaJpql grupo(String groupBy) {
        jpql.append(" group by ").append(groupBy);
        return this;
    }

    ConsultaJpql orden(String orderBy) {
        jpql.append(" order by ").append(orderBy);
        return this;
    }

    <T> TypedQuery<T> crear(EntityManager em, Class<T> tipo) {
        TypedQuery<T> q = em.createQuery(jpql.toString(), tipo);
        parametros.forEach(q::setParameter);
        return q;
    }
}
