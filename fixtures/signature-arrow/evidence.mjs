const create = async user => ({ user });
const erase = async user => { return user; };
create("a");
erase("a");
erase("b");
