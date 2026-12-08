package com.edutrack.backend.repository;

import com.edutrack.backend.model.Matricula;
import com.edutrack.backend.model.StatusMatricula;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class MatriculaRepositoryHibernate implements MatriculaRepository {

    @PersistenceContext
    private EntityManager em;

    @Override
    public Matricula save(Matricula matricula) {
        if (matricula.getId() == null) {
            em.persist(matricula);
            return matricula;
        }
        return em.merge(matricula);
    }

    @Override
    public Optional<Matricula> findById(Long id) {
        return Optional.ofNullable(em.find(Matricula.class, id));
    }

    @Override
    public List<Matricula> findAll() {
        return em.createQuery("select m from Matricula m", Matricula.class).getResultList();
    }

    @Override
    public boolean existsByAlunoIdAndTurmaIdAndStatus(Long alunoId, Long turmaId, StatusMatricula status) {
        Long total = em.createQuery(
                        "select count(m) from Matricula m "
                                + "where m.aluno.id = :alunoId and m.turma.id = :turmaId and m.status = :status",
                        Long.class)
                .setParameter("alunoId", alunoId)
                .setParameter("turmaId", turmaId)
                .setParameter("status", status)
                .getSingleResult();
        return total > 0;
    }

    @Override
    public long countByTurmaIdAndStatus(Long turmaId, StatusMatricula status) {
        return em.createQuery(
                        "select count(m) from Matricula m where m.turma.id = :turmaId and m.status = :status",
                        Long.class)
                .setParameter("turmaId", turmaId)
                .setParameter("status", status)
                .getSingleResult();
    }

    @Override
    public boolean existsByAlunoId(Long alunoId) {
        Long total = em.createQuery(
                        "select count(m) from Matricula m where m.aluno.id = :alunoId", Long.class)
                .setParameter("alunoId", alunoId)
                .getSingleResult();
        return total > 0;
    }

    @Override
    public boolean existsByTurmaId(Long turmaId) {
        Long total = em.createQuery(
                        "select count(m) from Matricula m where m.turma.id = :turmaId", Long.class)
                .setParameter("turmaId", turmaId)
                .getSingleResult();
        return total > 0;
    }
}
