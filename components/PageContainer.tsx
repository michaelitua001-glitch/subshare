import React from 'react';

interface PageContainerProps {
    children: React.ReactNode;
    className?: string;
    onClick?: (e: React.MouseEvent) => void;
}

const PageContainer: React.FC<PageContainerProps> = ({ children, className = '', onClick }) => {
    return (
        <div
            className={`h-full flex flex-col p-4 md:p-6 overflow-hidden bg-gray-50 dark:bg-background-dark transition-colors duration-300 relative ${className}`}
            onClick={onClick}
        >
            {children}
        </div>
    );
};

export default PageContainer;
