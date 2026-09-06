package tcc.sistema_estetica.Repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import tcc.sistema_estetica.Models.Tipo;

public interface TipoRepository extends JpaRepository<Tipo, Long> {

    Optional<Tipo> findByDescricaoIgnoreCase(String descricao);

}