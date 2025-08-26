import React, { useState } from 'react';

const SearchBar = ({ onSearch, noRecordsMessage }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = () => {
        onSearch(searchTerm);
        setSearchTerm('');
    };

    return (
        <div className="search-bar">
            <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by license plate"
            />
            <button onClick={handleSearch}>Search</button>
            {noRecordsMessage && <p>{noRecordsMessage}</p>}
        </div>
    );
};

export default SearchBar;