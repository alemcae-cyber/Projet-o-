package com.edutrack.backend.repository;

import com.edutrack.backend.model.Turma;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class TurmaRepositoryHibernate implements TurmaRepository {

    @PersistenceContext
    private EntityManager em;

    @Override
    public Turma save(Turma turma) {
        if (turma.getId() == null) {
            em.persist(turma);
            return turma;
        }
        return em.merge(turma);
    }

    @Override
    public Optional<Turma> findById(Long id) {
        return Optional.ofNullable(em.find(Turma.class, id));
    }

    @Override
    public List<Turma> findAll() {
        return em.createQuery("select t from Turma t", Turma.class).getResultList();
    }

    @Override
    public void delete(Turma turma) {
        em.remove(em.contains(turma) ? turma : em.merge(turma));
    }
}
