import classes from './SearchStyle.module.css';

export const Search = ({ searchTerm, setSearchTerm }) => {
    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
      };
    

    return (
        <div className={classes.conSearch}>
            
            <div className={classes.innerConSearch}>
                <input 
                    type="text" 
                    placeholder='Search' 
                    className={classes.inputSearch} 
                    onChange={handleSearchChange} // Обрабатываем изменение поля ввода
                />
            </div>
        </div>    
    );
};