package tcc.sistema_estetica.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import tcc.sistema_estetica.Models.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    Optional<Categoria> findByDescricaoIgnoreCase(String descricao);

    List<Categoria> findAllByOrderByIdCategoriaAsc();
}