const create = async user => ({ user });
const erase = async user => { return user; };
create();
erase("a", "b");
